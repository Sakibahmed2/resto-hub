/* eslint-disable react-hooks/purity */
import { useState, type FormEvent } from 'react';
import { CalendarDays, Users, CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../api/client';
import type { DiningTable, Reservation } from '../types';

const TIME_SLOTS = ['12:00:00', '13:30:00', '18:00:00', '19:30:00', '21:00:00'];

export default function ReservePage() {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const [date, setDate] = useState(tomorrow);
    const [timeSlot, setTimeSlot] = useState('19:30:00');
    const [partySize, setPartySize] = useState(2);
    const [tables, setTables] = useState<DiningTable[]>([]);
    const [searched, setSearched] = useState(false);
    const [selectedTable, setSelectedTable] = useState<DiningTable | null>(null);
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');
    const [error, setError] = useState('');
    const [receipt, setReceipt] = useState<Reservation | null>(null);

    const checkAvailability = async () => {
        setError('');
        setSelectedTable(null);
        setReceipt(null);
        try {
            const { data } = await api.get<DiningTable[]>('/tables/availability', {
                params: { date, timeSlot, partySize },
            });
            setTables(data);
            setSearched(true);
        } catch (err) {
            setError(getErrorMessage(err, 'Could not load table availability.'));
        }
    };

    const handleBook = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!selectedTable) return;
        setError('');
        try {
            const { data } = await api.post<Reservation>('/reservations', {
                diningTableId: selectedTable.id,
                guestName,
                guestPhone,
                partySize,
                reservationDate: date,
                timeSlot,
            });
            setReceipt(data);
            setSelectedTable(null);
            setSearched(false);
        } catch (err) {
            setError(getErrorMessage(err, 'Booking failed. Check your inputs.'));
        }
    };

    return (
        <main className="mx-auto max-w-3xl px-4 py-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Dine With Us</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Reserve a Table</h1>
            <p className="mt-1.5 text-sm text-secondary">
                Pick your slot, choose an open table, and receive an instant booking code.
            </p>

            {receipt && (
                <div className="card mt-6 border-success/35 p-6 text-center">
                    <CheckCircle2 className="mx-auto mb-2 h-11 w-11 text-success" />
                    <h2 className="text-xl font-bold">Reservation Confirmed!</h2>
                    <p className="mt-1 text-sm text-secondary">
                        Table {receipt.tableNumber} • {receipt.reservationDate} at {receipt.timeSlot}
                    </p>
                    <div className="mx-auto mt-4 max-w-xs rounded-xl border border-border bg-bg py-3 font-mono text-lg font-bold tracking-widest text-brand">
                        {receipt.bookingCode}
                    </div>
                </div>
            )}

            <div className="card mt-6 space-y-5 p-6">
                <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">Date</label>
                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field" />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">Time Slot</label>
                        <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="input-field">
                            {TIME_SLOTS.map((slot) => (
                                <option key={slot} value={slot}>{slot.slice(0, 5)}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">Party Size</label>
                        <input
                            type="number"
                            min={1}
                            max={20}
                            value={partySize}
                            onChange={(e) => setPartySize(Number(e.target.value))}
                            className="input-field"
                        />
                    </div>
                </div>

                <button type="button" onClick={checkAvailability} className="btn-secondary w-full py-3">
                    Check Available Tables
                </button>

                {error && <p className="alert-error">{error}</p>}

                {searched && (
                    <div className="pt-2">
                        <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
                            <CalendarDays className="h-4 w-4 text-brand" /> Available Tables ({tables.length})
                        </h3>
                        {tables.length === 0 ? (
                            <p className="text-sm text-secondary">No tables available for this slot. Try another time.</p>
                        ) : (
                            <div className="grid gap-3 sm:grid-cols-2">
                                {tables.map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => setSelectedTable(t)}
                                        className={`rounded-xl border p-4 text-left transition-all duration-200 cursor-pointer ${selectedTable?.id === t.id
                                            ? 'border-brand bg-brand/15 ring-1 ring-brand'
                                            : 'border-border bg-elevated hover:border-brand/50'
                                            }`}
                                    >
                                        <p className="font-bold text-ink">Table {t.tableNumber}</p>
                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-secondary">
                                            <Users className="h-3.5 w-3.5 text-brand" /> Up to {t.capacity} guests • {t.locationZone}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {selectedTable && (
                    <form onSubmit={handleBook} className="space-y-3 border-t border-border pt-5">
                        <p className="text-sm font-semibold">
                            Complete Booking for <span className="text-brand">Table {selectedTable.tableNumber}</span>
                        </p>
                        <input type="text" required placeholder="Guest Name" value={guestName} onChange={(e) => setGuestName(e.target.value)} className="input-field" />
                        <input type="tel" required placeholder="Phone Number" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} className="input-field" />
                        <button type="submit" className="btn-primary w-full py-3">Confirm Reservation</button>
                    </form>
                )}
            </div>
        </main>
    );
}