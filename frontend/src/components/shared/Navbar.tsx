import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { LogIn, Menu, ShoppingBag, UtensilsCrossed, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';

const NAV_LINKS = [
    { to: '/', label: 'Menu', end: true },
    { to: '/reserve', label: 'Reserve', end: false },
    { to: '/track', label: 'Track', end: false },
];

export default function Navbar() {
    const { count, setIsOpen } = useCart();
    const [mobileOpen, setMobileOpen] = useState(false);

    const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
        `px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
            ? 'bg-brand text-bg font-semibold shadow-sm shadow-brand/25'
            : 'text-secondary hover:text-ink hover:bg-elevated'
        }`;

    const mobileLinkClass = ({ isActive }: { isActive: boolean }) =>
        `block rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 ${isActive
            ? 'bg-brand text-bg font-semibold'
            : 'text-secondary hover:bg-elevated hover:text-ink'
        }`;

    return (
        <header className="sticky top-0 z-30 border-b border-border bg-bg/90 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8">
                {/* Brand */}
                <Link
                    to="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex shrink-0 items-center gap-2.5 text-base font-bold tracking-tight text-ink sm:text-lg"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/30 bg-brand/15 text-brand">
                        <UtensilsCrossed className="h-4 w-4" />
                    </span>
                    <span>RestoHub</span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-1.5 md:flex">
                    {NAV_LINKS.map((link) => (
                        <NavLink key={link.to} to={link.to} end={link.end} className={desktopLinkClass}>
                            {link.label}
                        </NavLink>
                    ))}

                    <Link
                        to="/admin/login"
                        className="ml-1 flex items-center gap-1.5 rounded-xl border border-border bg-elevated px-3.5 py-2 text-sm font-medium text-ink transition-all duration-200 hover:border-brand/60 hover:bg-brand/10"
                    >
                        <LogIn className="h-4 w-4 text-brand" />
                        <span>Login</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        aria-label="Open order cart"
                        className="relative ml-1 flex items-center gap-2 rounded-xl bg-brand px-3.5 py-2 text-sm font-semibold text-bg shadow-sm shadow-brand/20 transition-all duration-200 hover:bg-brand-hover cursor-pointer"
                    >
                        <ShoppingBag className="h-4 w-4" />
                        <span>Cart</span>
                        {count > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-bg px-1.5 text-xs font-bold text-ink">
                                {count}
                            </span>
                        )}
                    </button>
                </nav>

                {/* Mobile Actions */}
                <div className="flex items-center gap-2 md:hidden">
                    <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        aria-label="Open order cart"
                        className="relative flex items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-sm font-semibold text-bg shadow-sm shadow-brand/20 transition hover:bg-brand-hover cursor-pointer"
                    >
                        <ShoppingBag className="h-4 w-4" />
                        {count > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-bg px-1.5 text-[11px] font-bold text-ink">
                                {count}
                            </span>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={mobileOpen}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-elevated text-ink transition hover:border-brand/50 cursor-pointer"
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown Drawer */}
            {mobileOpen && (
                <div className="border-t border-border bg-surface px-4 pb-4 pt-3 md:hidden">
                    <nav className="space-y-1.5">
                        {NAV_LINKS.map((link) => (
                            <NavLink
                                key={link.to}
                                to={link.to}
                                end={link.end}
                                onClick={() => setMobileOpen(false)}
                                className={mobileLinkClass}
                            >
                                {link.label}
                            </NavLink>
                        ))}

                        <Link
                            to="/admin/login"
                            onClick={() => setMobileOpen(false)}
                            className="mt-2 flex items-center gap-2 rounded-xl border border-border bg-elevated px-4 py-2.5 text-sm font-medium text-ink transition hover:border-brand/60 hover:bg-brand/10"
                        >
                            <LogIn className="h-4 w-4 text-brand" />
                            <span>Login</span>
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    );
}