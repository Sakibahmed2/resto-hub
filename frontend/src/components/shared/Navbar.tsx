import { Link, NavLink } from 'react-router-dom';
import { ShoppingBag, UtensilsCrossed, LogIn } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function Navbar() {
    const { count, setIsOpen } = useCart();

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
            ? 'bg-brand text-bg font-semibold shadow-sm shadow-brand/25'
            : 'text-secondary hover:text-ink hover:bg-elevated'
        }`;

    return (
        <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
                <Link to="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand/30 bg-brand/15 text-brand">
                        <UtensilsCrossed className="h-4 w-4" />
                    </span>
                    RestoHub
                </Link>

                <nav className="flex items-center gap-1 sm:gap-1.5">
                    <NavLink to="/" end className={linkClass}>Menu</NavLink>
                    <NavLink to="/reserve" className={linkClass}>Reserve</NavLink>
                    <NavLink to="/track" className={linkClass}>Track</NavLink>

                    <Link
                        to="/admin/login"
                        className="ml-1 flex items-center gap-1.5 rounded-xl border border-border bg-elevated px-3.5 py-2 text-sm font-medium text-ink transition-all duration-200 hover:border-brand/60 hover:bg-brand/10"
                    >
                        <LogIn className="h-4 w-4 text-brand" />
                        <span className="hidden sm:inline">Login</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setIsOpen(true)}
                        aria-label="Open order cart"
                        className="relative ml-1 flex items-center gap-2 rounded-xl bg-brand px-3.5 py-2 text-sm font-semibold text-bg shadow-sm shadow-brand/20 transition-all duration-200 hover:bg-brand-hover cursor-pointer"
                    >
                        <ShoppingBag className="h-4 w-4" />
                        <span className="hidden sm:inline">Cart</span>
                        {count > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-bg px-1.5 text-xs font-bold text-ink">
                                {count}
                            </span>
                        )}
                    </button>
                </nav>
            </div>
        </header>
    );
}