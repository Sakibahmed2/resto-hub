/* eslint-disable react-hooks/purity */
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock, MapPin, Sparkles, Users } from 'lucide-react';
import type { DiningTable, Reservation } from '../../types';
import api, { getErrorMessage } from '../../api/client';

const TIME_SLOTS = [
    { value: '12:00:00', label: '12:00 PM', meal: 'Lunch' },
    { value: '13:30:00', label: '1:30 PM', meal: 'Lunch' },
    { value: '18:00:00', label: '6:00 PM', meal: 'Early Dinner' },
    { value: '19:30:00', label: '7:30 PM', meal: 'Prime Dinner' },
    { value: '21:00:00', label: '9:00 PM', meal: 'Late Dinner' },
];

export default function ReservePage() {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    const [date, setDate] = useState(tomorrow);
    const [timeSlot, setTimeSlot] = useState('19:30:00');
    const [partySize, setPartySize] = useState(2);
    const [tables, setTables] = useState<DiningTable[]>([]);
    const [searched, setSearched] = useState(false);
    const [checking, setChecking] = useState(false);
    const [selectedTable, setSelectedTable] = useState<DiningTable | null>(null);
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');
    const [booking, setBooking] = useState(false);
    const [error, setError] = useState('');
    const [receipt, setReceipt] = useState<Reservation | null>(null);

    const currentStep = receipt ? 3 : selectedTable ? 3 : searched ? 2 : 1;

    const checkAvailability = async () => {
        setError('');
        setSelectedTable(null);
        setReceipt(null);
        setChecking(true);
        try {
            const { data } = await api.get<DiningTable[]>('/tables/availability', {
                params: { date, timeSlot, partySize },
            });
            setTables(data);
            setSearched(true);
        } catch (err) {
            setError(getErrorMessage(err, 'Could not load table availability.'));
        } finally {
            setChecking(false);
        }
    };

    const handleBook = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!selectedTable) return;
        setError('');
        setBooking(true);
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
            setGuestName('');
            setGuestPhone('');
        } catch (err) {
            setError(getErrorMessage(err, 'Booking failed. Check your inputs.'));
        } finally {
            setBooking(false);
        }
    };

    return (
        <main className="mx-auto max-w-6xl px-4 py-10">
            <div className="mb-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">Dine With Us</p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Reserve Your Table</h1>
                <p className="mt-2 max-w-xl text-sm text-secondary">
                    Instant confirmation with zero account required. Choose your seating zone and receive a live booking code.
                </p>
            </div>

            {/* Step Indicator */}
            <div className="mb-8 flex flex-wrap items-center gap-3 text-xs font-semibold">
                {[
                    [1, 'Date & Guests'],
                    [2, 'Pick a Table'],
                    [3, 'Confirm'],
                ].map(([step, label]) => {
                    const num = Number(step);
                    const active = currentStep >= num;
                    return (
                        <div
                            key={label}
                            className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 transition ${active
                                ? 'border-brand/40 bg-brand/15 text-brand'
                                : 'border-border bg-surface text-muted'
                                }`}
                        >
                            <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${active ? 'bg-brand text-bg' : 'bg-elevated text-secondary'
                                    }`}
                            >
                                {num}
                            </span>
                            {label}
                        </div>
                    );
                })}
            </div>

            <div className="grid gap-8 lg:grid-cols-12">
                {/* Left Atmospheric Highlight Panel */}
                <aside className="lg:col-span-4 space-y-5">
                    <div className="card overflow-hidden">
                        <div className="relative aspect-4/3 overflow-hidden bg-elevated">
                            <img
                                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80"
                                alt="RestoHub dining room"
                                className="h-full w-full object-cover"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-bg via-bg/20 to-transparent" />
                            <div className="absolute bottom-4 left-4 right-4">
                                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand">
                                    <Sparkles className="h-3.5 w-3.5" /> Evening Ambience
                                </p>
                                <p className="mt-1 text-lg font-bold text-ink">Warm lighting, open kitchen</p>
                            </div>
                        </div>
                        <div className="space-y-3 p-5 text-sm text-secondary">
                            <div className="flex items-center gap-2.5">
                                <Clock className="h-4 w-4 text-brand shrink-0" />
                                <span>Daily Service: 12:00 PM – 11:00 PM</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <MapPin className="h-4 w-4 text-brand shrink-0" />
                                <span>Window, Main Hall, Patio & Private Room</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <Users className="h-4 w-4 text-brand shrink-0" />
                                <span>Instant booking for 1 to 20 guests</span>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Right Interactive Booking Panel */}
                <section className="lg:col-span-8 space-y-6">
                    {receipt && (
                        <div className="card border-success/40 bg-linear-to-br from-surface to-elevated p-6 text-center">
                            <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-success" />
                            <h2 className="text-2xl font-extrabold">Your Table Is Reserved!</h2>
                            <p className="mt-1 text-sm text-secondary">
                                Table <strong className="text-ink">{receipt.tableNumber}</strong> • {receipt.partySize} guests •{' '}
                                {receipt.reservationDate} at {receipt.timeSlot.slice(0, 5)}
                            </p>
                            <div className="mx-auto mt-5 max-w-xs rounded-xl border border-dashed border-brand/60 bg-bg px-6 py-4">
                                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">Booking Code</p>
                                <p className="mt-1 font-mono text-2xl font-bold tracking-widest text-brand">
                                    {receipt.bookingCode}
                                </p>
                            </div>
                            <Link to="/track" className="btn-secondary mt-5">
                                Track or Manage Reservation
                            </Link>
                        </div>
                    )}

                    <div className="card p-6 sm:p-7 space-y-6">
                        {/* Step 1: Date & Party */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                                    Select Date
                                </label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="input-field"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                                    Party Size
                                </label>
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

                        {/* Visual Time Slot Pills */}
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-secondary">
                                Preferred Time Slot
                            </label>
                            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                                {TIME_SLOTS.map((slot) => {
                                    const active = timeSlot === slot.value;
                                    return (
                                        <button
                                            key={slot.value}
                                            type="button"
                                            onClick={() => setTimeSlot(slot.value)}
                                            className={`rounded-xl border px-3 py-2.5 text-center transition-all duration-200 cursor-pointer ${active
                                                ? 'border-brand bg-brand text-bg shadow-sm shadow-brand/25'
                                                : 'border-border bg-elevated text-ink hover:border-brand/50'
                                                }`}
                                        >
                                            <p className="text-sm font-bold">{slot.label}</p>
                                            <p className={`text-[10px] font-medium ${active ? 'text-bg/80' : 'text-muted'}`}>
                                                {slot.meal}
                                            </p>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={checkAvailability}
                            disabled={checking}
                            className="btn-primary w-full py-3"
                        >
                            <CalendarDays className="h-4 w-4" />
                            {checking ? 'Checking Tables...' : 'Check Available Tables'}
                        </button>

                        {error && <p className="alert-error">{error}</p>}

                        {/* Step 2: Table Selection */}
                        {searched && (
                            <div className="border-t border-border pt-6">
                                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-ink">
                                    Available Tables
                                    <span className="rounded-full bg-brand/15 px-2.5 py-0.5 text-xs text-brand">
                                        {tables.length} open
                                    </span>
                                </h3>
                                {tables.length === 0 ? (
                                    <p className="rounded-xl border border-border bg-elevated p-5 text-center text-sm text-secondary">
                                        No tables are open for that slot. Try a different time or date.
                                    </p>
                                ) : (
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {tables.map((t) => {
                                            const active = selectedTable?.id === t.id;
                                            return (
                                                <button
                                                    key={t.id}
                                                    type="button"
                                                    onClick={() => setSelectedTable(t)}
                                                    className={`rounded-xl border p-4 text-left transition-all duration-200 cursor-pointer ${active
                                                        ? 'border-brand bg-brand/15 ring-1 ring-brand'
                                                        : 'border-border bg-elevated hover:border-brand/50'
                                                        }`}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-base font-bold text-ink">Table {t.tableNumber}</p>
                                                        <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-secondary">
                                                            {t.locationZone}
                                                        </span>
                                                    </div>
                                                    <p className="mt-2 flex items-center gap-1.5 text-xs text-secondary">
                                                        <Users className="h-3.5 w-3.5 text-brand" /> Up to {t.capacity} guests
                                                    </p>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Step 3: Guest Details */}
                        {selectedTable && (
                            <form onSubmit={handleBook} className="space-y-4 border-t border-border pt-6">
                                <p className="text-sm font-bold">
                                    Finalize Booking for <span className="text-brand">Table {selectedTable.tableNumber}</span>
                                </p>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <input
                                        type="text"
                                        required
                                        placeholder="Full Name"
                                        value={guestName}
                                        onChange={(e) => setGuestName(e.target.value)}
                                        className="input-field"
                                    />
                                    <input
                                        type="tel"
                                        required
                                        placeholder="Phone Number"
                                        value={guestPhone}
                                        onChange={(e) => setGuestPhone(e.target.value)}
                                        className="input-field"
                                    />
                                </div>
                                <button type="submit" disabled={booking} className="btn-primary w-full py-3">
                                    {booking ? 'Confirming...' : 'Confirm Reservation'}
                                </button>
                            </form>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}