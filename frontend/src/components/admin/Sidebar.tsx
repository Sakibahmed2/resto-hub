import { Link, NavLink } from 'react-router-dom';
import {
    Bell,
    CalendarDays,
    ExternalLink,
    LayoutDashboard,
    LogOut,
    ShoppingBag,
    Utensils,
    UtensilsCrossed,
    X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AdminSidebarProps {
    open: boolean;
    onClose: () => void;
    alertCount: number;
}

const NAV_ITEMS = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/menu', label: 'Menu', icon: Utensils, end: false },
    { to: '/admin/reservations', label: 'Reservations', icon: CalendarDays, end: false },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingBag, end: false },
    { to: '/admin/alerts', label: 'Live Alerts', icon: Bell, end: false },
];

export default function AdminSidebar({ open, onClose, alertCount }: AdminSidebarProps) {
    const { email, logout } = useAuth();

    return (
        <>
            {open && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
                    onClick={onClose}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-transform duration-200 lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex items-center justify-between border-b border-border px-5 py-4">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/30 bg-brand/15 text-brand">
                            <UtensilsCrossed className="h-4 w-4" />
                        </span>
                        <div>
                            <p className="text-sm font-bold leading-none text-ink">RestoHub</p>
                            <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-brand">
                                Admin Console
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close sidebar"
                        className="rounded-lg p-1 text-secondary hover:bg-elevated hover:text-ink lg:hidden cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-1.5 p-4">
                    {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={end}
                            onClick={onClose}
                            className={({ isActive }) =>
                                `flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${isActive
                                    ? 'bg-brand text-bg font-semibold shadow-sm shadow-brand/25'
                                    : 'text-secondary hover:bg-elevated hover:text-ink'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <span className="flex items-center gap-2.5">
                                        <Icon className="h-4 w-4" />
                                        {label}
                                    </span>
                                    {label === 'Live Alerts' && alertCount > 0 && (
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-xs font-bold ${isActive ? 'bg-bg text-ink' : 'bg-brand/20 text-brand'
                                                }`}
                                        >
                                            {alertCount}
                                        </span>
                                    )}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="space-y-2 border-t border-border p-4">
                    <div className="rounded-xl bg-elevated px-3.5 py-2.5">
                        <p className="text-[11px] uppercase tracking-wider text-muted">Signed in as</p>
                        <p className="truncate text-xs font-medium text-ink">{email ?? 'Admin'}</p>
                    </div>

                    <Link
                        to="/"
                        className="flex w-full items-center gap-2 rounded-xl border border-border bg-bg px-3.5 py-2 text-sm font-medium text-secondary transition hover:border-brand/50 hover:text-ink"
                    >
                        <ExternalLink className="h-4 w-4" /> View Storefront
                    </Link>

                    <button
                        type="button"
                        onClick={logout}
                        className="flex w-full items-center gap-2 rounded-xl border border-border bg-bg px-3.5 py-2 text-sm font-medium text-secondary transition hover:border-danger/50 hover:text-danger cursor-pointer"
                    >
                        <LogOut className="h-4 w-4" /> Logout
                    </button>
                </div>
            </aside>
        </>
    );
}