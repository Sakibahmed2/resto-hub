
import { Link, NavLink } from 'react-router-dom';
import {
    ShoppingBag,
    UtensilsCrossed,
    ShieldCheck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function Navbar() {
    const { count, setIsOpen } = useCart();

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `relative flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 sm:px-4 ${isActive
            ? 'bg-brand/15 text-brand'
            : 'text-secondary hover:bg-elevated hover:text-ink'
        }`;

    return (
        <header className="sticky top-0 z-50 border-b border-border/80 bg-bg/85 backdrop-blur-xl">
            <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">

                {/* Logo */}
                <Link to="/" className="group flex shrink-0 items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand/30 bg-brand/15 text-brand transition-all duration-300 group-hover:rotate-[-8deg] group-hover:bg-brand group-hover:text-bg">
                        <UtensilsCrossed size={19} strokeWidth={2.2} />
                    </span>

                    <span className="text-lg font-extrabold tracking-tight text-ink sm:text-xl">
                        Resto<span className="text-brand">Hub</span>
                    </span>
                </Link>

                {/* Navigation */}
                <nav className="flex items-center gap-0.5 sm:gap-1">
                    <NavLink to="/" end className={linkClass}>
                        Menu
                    </NavLink>

                    <NavLink to="/reserve" className={linkClass}>
                        Reserve
                    </NavLink>

                    <NavLink to="/track" className={linkClass}>
                        Track
                    </NavLink>

                    <NavLink to="/admin" className={linkClass}>
                        <ShieldCheck size={16} />
                        <span className="hidden md:inline">Admin</span>
                    </NavLink>
                </nav>

                {/* Cart */}
                <button
                    type="button"
                    onClick={() => setIsOpen(true)}
                    aria-label={`Open cart, ${count} items`}
                    className="group flex shrink-0 items-center gap-2 rounded-xl bg-brand px-3 py-2.5 text-sm font-bold text-bg shadow-md shadow-brand/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-hover hover:shadow-brand/25 active:translate-y-0 sm:px-4"
                >
                    <ShoppingBag
                        size={17}
                        className="transition-transform duration-300 group-hover:rotate-[-8deg]"
                    />

                    <span className="hidden sm:inline">Cart</span>

                    <span className="flex h-6 min-w-6 items-center justify-center rounded-lg bg-bg/15 px-1.5 text-xs font-bold">
                        {count}
                    </span>
                </button>
            </div>

            {/* Accent divider */}
            <div className="h-px bg-linear-to-r from-transparent via-brand/30 to-transparent" />
        </header>
    );
}
