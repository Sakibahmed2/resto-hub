import { Link } from 'react-router-dom';
import { useAdminData } from '../../layouts/AdminLayout';

export default function AdminOverviewPage() {
    const { summary, reservations, orders } = useAdminData();

    return (
        <div className="space-y-6">
            {summary && (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {([
                        ['Today Reservations', summary.todaysReservations, 'text-ink'],
                        ['Pending Orders', summary.pendingOrders, 'text-warning'],
                        ['Today Revenue', `$${summary.todaysRevenue.toFixed(2)}`, 'text-brand'],
                        ['Active Tables', summary.activeTables, 'text-success'],
                    ] as const).map(([label, value, tone]) => (
                        <div key={label} className="card p-5">
                            <p className="text-xs font-semibold uppercase tracking-wider text-secondary">{label}</p>
                            <p className={`mt-2 text-3xl font-extrabold tabular-nums ${tone}`}>{value}</p>
                        </div>
                    ))}
                </div>
            )}

            <div className="grid gap-6 xl:grid-cols-2">
                <section className="card p-6">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-bold">Recent Reservations</h2>
                        <Link to="/admin/reservations" className="text-xs font-semibold text-brand hover:underline">
                            View all
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {reservations.slice(0, 5).map((r) => (
                            <div key={r.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated p-3.5 text-sm">
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-ink">
                                        <span className="font-mono text-brand">{r.bookingCode}</span> • {r.guestName}
                                    </p>
                                    <p className="mt-0.5 text-xs text-secondary">
                                        Table {r.tableNumber} • {r.reservationDate} {r.timeSlot}
                                    </p>
                                </div>
                                <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-secondary">
                                    {r.status}
                                </span>
                            </div>
                        ))}
                        {reservations.length === 0 && (
                            <p className="py-6 text-center text-sm text-muted">No reservations yet.</p>
                        )}
                    </div>
                </section>

                <section className="card p-6">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-lg font-bold">Recent Orders</h2>
                        <Link to="/admin/orders" className="text-xs font-semibold text-brand hover:underline">
                            View all
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {orders.slice(0, 5).map((o) => (
                            <div key={o.id} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-elevated p-3.5 text-sm">
                                <div className="min-w-0">
                                    <p className="truncate font-semibold text-ink">
                                        <span className="font-mono text-brand">{o.orderCode}</span> • ${o.totalAmount.toFixed(2)}
                                    </p>
                                    <p className="mt-0.5 text-xs text-secondary">
                                        {o.guestName} • {o.items.length} item(s)
                                    </p>
                                </div>
                                <span className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-secondary">
                                    {o.status}
                                </span>
                            </div>
                        ))}
                        {orders.length === 0 && (
                            <p className="py-6 text-center text-sm text-muted">No orders yet.</p>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}