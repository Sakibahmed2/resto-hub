import { Bell, Trash2 } from 'lucide-react';
import { useAdminData } from '../../layouts/AdminLayout';

export default function AdminAlertsPage() {
    const { alerts, clearAlerts } = useAdminData();

    return (
        <section className="card p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                    <Bell className="h-5 w-5 text-brand" /> Live SignalR Activity
                </h2>
                {alerts.length > 0 && (
                    <button
                        type="button"
                        onClick={clearAlerts}
                        className="btn-secondary py-1.5 text-xs"
                    >
                        <Trash2 className="h-3.5 w-3.5" /> Clear
                    </button>
                )}
            </div>

            {alerts.length === 0 ? (
                <p className="py-12 text-center text-sm text-muted">
                    Waiting for new reservations, cancellations, or orders...
                </p>
            ) : (
                <div className="space-y-2.5">
                    {alerts.map((a) => (
                        <div key={a.id} className="flex items-center justify-between gap-3 rounded-xl border border-brand/30 bg-brand/10 px-4 py-3 text-sm">
                            <span className="text-ink">{a.text}</span>
                            <span className="shrink-0 font-mono text-xs text-secondary">{a.time}</span>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}