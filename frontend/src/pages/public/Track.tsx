import { useState, type FormEvent } from 'react';
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  Search,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import type { Order, Reservation } from '../../types';
import api, { getErrorMessage } from '../../api/client';

type TrackedRecord =
  | { kind: 'reservation'; data: Reservation }
  | { kind: 'order'; data: Order };

const RSV_STEPS = ['Pending', 'Confirmed', 'Seated', 'Completed'];
const ORD_STEPS = ['Pending', 'Preparing', 'Ready', 'Completed'];

export default function TrackPage() {
  const [code, setCode] = useState('');
  const [record, setRecord] = useState<TrackedRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [cancelPhone, setCancelPhone] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleTrack = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setRecord(null);
    setLoading(true);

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
      setError('No order or reservation found for that code. Double-check and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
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

  const steps = record?.kind === 'order' ? ORD_STEPS : RSV_STEPS;
  const currentIdx = record ? steps.indexOf(record.data.status) : -1;
  const isCancelled = record?.data.status === 'Cancelled';

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      {/* Header */}
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Live Lookup</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Track Your Booking or Order
        </h1>
        <p className="mt-2 text-sm text-secondary">
          Enter your <span className="font-mono text-ink">RSV-XXXXXX</span> reservation code or{' '}
          <span className="font-mono text-ink">ORD-XXXXXX</span> order code below.
        </p>
      </div>

      {/* Search Box */}
      <form onSubmit={handleTrack} className="card mt-8 flex flex-col gap-3 p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-muted" />
          <input
            type="text"
            required
            placeholder="e.g. RSV-8F2K9P or ORD-3A7M1Q"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="input-field border-transparent bg-elevated py-3 pl-10 font-mono uppercase tracking-wider"
          />
        </div>
        <button type="submit" disabled={loading} className="btn-primary px-6 py-3">
          {loading ? 'Searching...' : 'Track Status'}
        </button>
      </form>

      {error && <p className="alert-error mt-4">{error}</p>}
      {message && <p className="alert-success mt-4">{message}</p>}

      {/* Result Card */}
      {record && (
        <div className="card mt-8 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-elevated/60 px-6 py-5">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand/30 bg-brand/15 text-brand">
                {record.kind === 'reservation' ? (
                  <CalendarDays className="h-5 w-5" />
                ) : (
                  <ShoppingBag className="h-5 w-5" />
                )}
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  {record.kind === 'reservation' ? 'Table Reservation' : 'Guest Order'}
                </p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xl font-bold text-ink">
                    {record.kind === 'reservation' ? record.data.bookingCode : record.data.orderCode}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        record.kind === 'reservation' ? record.data.bookingCode : record.data.orderCode
                      )
                    }
                    className="rounded-md p-1 text-muted transition hover:bg-surface hover:text-ink cursor-pointer"
                    aria-label="Copy code"
                  >
                    {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <span
              className={`rounded-full border px-3.5 py-1 text-xs font-bold ${isCancelled
                ? 'border-danger/40 bg-danger/15 text-danger'
                : 'border-brand/40 bg-brand/15 text-brand'
                }`}
            >
              {record.data.status}
            </span>
          </div>

          <div className="space-y-6 p-6">
            {/* Progress Stepper */}
            {isCancelled ? (
              <div className="flex items-center gap-3 rounded-xl border border-danger/35 bg-danger/10 p-4 text-sm text-danger">
                <XCircle className="h-5 w-5 shrink-0" />
                <span>This {record.kind} has been cancelled.</span>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {steps.map((step, idx) => {
                  const done = idx <= currentIdx;
                  return (
                    <div key={step} className="text-center">
                      <div
                        className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition ${done
                          ? 'border-brand bg-brand text-bg'
                          : 'border-border bg-elevated text-muted'
                          }`}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                      </div>
                      <p className={`text-[11px] font-semibold ${done ? 'text-ink' : 'text-muted'}`}>
                        {step}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Metadata */}
            <div className="grid gap-3 rounded-xl border border-border bg-elevated p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted">Guest Name</p>
                <p className="mt-0.5 font-semibold text-ink">{record.data.guestName}</p>
              </div>
              {record.kind === 'reservation' ? (
                <>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted">Table & Party</p>
                    <p className="mt-0.5 font-semibold text-ink">
                      Table {record.data.tableNumber} • {record.data.partySize} guests
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted">Date</p>
                    <p className="mt-0.5 font-semibold text-ink">{record.data.reservationDate}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted">Time Slot</p>
                    <p className="mt-0.5 font-semibold text-ink">{record.data.timeSlot.slice(0, 5)}</p>
                  </div>
                </>
              ) : (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted">Total Amount</p>
                  <p className="mt-0.5 font-bold tabular-nums text-brand">
                    ${record.data.totalAmount.toFixed(2)}
                  </p>
                </div>
              )}
            </div>

            {/* Order Items */}
            {record.kind === 'order' && (
              <div className="space-y-2.5 border-t border-border pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted">Order Summary</p>
                {record.data.items.map((i) => (
                  <div key={i.menuItemId} className="flex justify-between text-sm text-secondary">
                    <span>
                      <strong className="text-ink">{i.quantity}×</strong> {i.menuItemName}
                    </span>
                    <span className="tabular-nums">${i.lineTotal.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Guest Cancellation */}
            {record.kind === 'reservation' &&
              ['Pending', 'Confirmed'].includes(record.data.status) && (
                <form onSubmit={handleCancel} className="space-y-3 border-t border-border pt-5">
                  <p className="text-xs font-semibold text-secondary">
                    Need to cancel? Enter the phone number used when booking:
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="tel"
                      required
                      placeholder="Phone number"
                      value={cancelPhone}
                      onChange={(e) => setCancelPhone(e.target.value)}
                      className="input-field flex-1 focus:border-danger"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-danger px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 cursor-pointer"
                    >
                      Cancel Booking
                    </button>
                  </div>
                </form>
              )}
          </div>
        </div>
      )}
    </main>
  );
}