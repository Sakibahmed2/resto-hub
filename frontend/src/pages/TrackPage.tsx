import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import type { Order, Reservation } from '../types';

type TrackedRecord =
  | { kind: 'reservation'; data: Reservation }
  | { kind: 'order'; data: Order };

export default function TrackPage() {
  const [code, setCode] = useState('');
  const [record, setRecord] = useState<TrackedRecord | null>(null);
  const [cancelPhone, setCancelPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleTrack = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setRecord(null);

    const cleaned = code.trim().toUpperCase();
    try {
      if (cleaned.startsWith('ORD')) {
        const { data } = await api.get<Order>(`/orders/track/${cleaned}`);
        setRecord({ kind: 'order', data });
      } else {
        const { data } = await api.get<Reservation>(`/reservations/track/${cleaned}`);
        setRecord({ kind: 'reservation', data });
      }
    } catch {
      setError('No order or reservation found for that code.');
    }
  };

  const handleCancel = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!record || record.kind !== 'reservation') return;

    setError('');
    setMessage('');
    try {
      const { data } = await api.post<{ message: string }>('/reservations/cancel', {
        bookingCode: record.data.bookingCode,
        guestPhone: cancelPhone,
      });
      setMessage(data.message);
      setRecord({ kind: 'reservation', data: { ...record.data, status: 'Cancelled' } });
      setCancelPhone('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not cancel reservation.'));
    }
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Live Status</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Track Booking or Order</h1>
      <p className="mt-1.5 text-sm text-secondary">
        Enter your code (e.g., <span className="font-mono text-ink">RSV-XXXXXX</span> or{' '}
        <span className="font-mono text-ink">ORD-XXXXXX</span>).
      </p>

      <form onSubmit={handleTrack} className="mt-6 flex gap-2.5">
        <input
          type="text"
          required
          placeholder="RSV-XXXXXX or ORD-XXXXXX"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="input-field flex-1 bg-surface font-mono uppercase"
        />
        <button type="submit" className="btn-primary px-5">
          <Search className="h-4 w-4" /> Track
        </button>
      </form>

      {error && <p className="alert-error mt-4">{error}</p>}
      {message && <p className="alert-success mt-4">{message}</p>}

      {record && (
        <div className="card mt-6 space-y-3 p-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-lg font-bold text-ink">
              {record.kind === 'reservation' ? record.data.bookingCode : record.data.orderCode}
            </span>
            <span className="rounded-full border border-brand/35 bg-brand/15 px-3 py-1 text-xs font-semibold text-brand">
              {record.data.status}
            </span>
          </div>
          <p className="text-sm text-secondary">
            Guest: <strong className="text-ink">{record.data.guestName}</strong>
          </p>

          {record.kind === 'reservation' ? (
            <>
              <p className="text-sm text-secondary">
                Table {record.data.tableNumber} • {record.data.partySize} guests
              </p>
              <p className="text-sm text-secondary">
                {record.data.reservationDate} at {record.data.timeSlot}
              </p>

              {['Pending', 'Confirmed'].includes(record.data.status) && (
                <form onSubmit={handleCancel} className="mt-4 space-y-2.5 border-t border-border pt-4">
                  <p className="text-xs font-medium text-secondary">
                    Need to cancel? Confirm the phone number used for booking:
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="tel"
                      required
                      placeholder="Phone number"
                      value={cancelPhone}
                      onChange={(e) => setCancelPhone(e.target.value)}
                      className="input-field flex-1 py-2 focus:border-danger"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-danger px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </>
          ) : (
            <div className="space-y-2.5 border-t border-border pt-3.5">
              {record.data.items.map((i) => (
                <div key={i.menuItemId} className="flex justify-between text-sm text-secondary">
                  <span>
                    <strong className="text-ink">{i.quantity}×</strong> {i.menuItemName}
                  </span>
                  <span className="tabular-nums">${i.lineTotal.toFixed(2)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-border pt-2.5 text-base font-bold text-ink">
                <span>Total</span>
                <span className="tabular-nums text-brand">${record.data.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}