/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Leaf, Plus, Search } from 'lucide-react';
import api from '../../api/client';
import { useCart } from '../../context/CartContext';
import { getFoodImageUrl } from '../../utils/foodImages';
import type { MenuCategory, MenuItem } from '../../types';

export default function MenuPage() {
    const [categories, setCategories] = useState<MenuCategory[]>([]);
    const [items, setItems] = useState<MenuItem[]>([]);
    const [selectedCat, setSelectedCat] = useState('');
    const [vegOnly, setVegOnly] = useState(false);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const { toggleItem, isInCart } = useCart();

    useEffect(() => {
        api.get<MenuCategory[]>('/menu/categories').then((res) => setCategories(res.data));
    }, []);

    useEffect(() => {
        setLoading(true);
        const params: Record<string, string | boolean> = {};
        if (selectedCat) params.categoryId = selectedCat;
        if (vegOnly) params.isVegetarian = true;
        if (search.trim()) params.search = search.trim();

        api
            .get<MenuItem[]>('/menu', { params })
            .then((res) => setItems(res.data))
            .finally(() => setLoading(false));
    }, [selectedCat, vegOnly, search]);

    return (
        <main className="mx-auto w-full max-w-6xl overflow-x-clip px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            {/* Header */}
            <div className="mb-8 text-center sm:text-left">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                    Crafted Fresh Daily
                </p>
                <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                    Explore Our Menu
                </h1>
                <p className="mt-2 text-sm text-secondary">
                    Order directly as a guest — no account required.
                </p>
            </div>

            {/* Filters & Search */}
            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
                    <button
                        type="button"
                        onClick={() => setSelectedCat('')}
                        className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-200 cursor-pointer ${selectedCat === ''
                            ? 'border-transparent bg-brand text-bg font-semibold shadow-sm shadow-brand/25'
                            : 'border-border bg-surface text-secondary hover:border-brand/50 hover:text-ink'
                            }`}
                    >
                        All
                    </button>
                    {categories.map((cat) => (
                        <button
                            type="button"
                            key={cat.id}
                            onClick={() => setSelectedCat(String(cat.id))}
                            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-200 cursor-pointer ${selectedCat === String(cat.id)
                                ? 'border-transparent bg-brand text-bg font-semibold shadow-sm shadow-brand/25'
                                : 'border-border bg-surface text-secondary hover:border-brand/50 hover:text-ink'
                                }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                <div className="flex w-full items-center gap-2.5 lg:w-auto">
                    <div className="relative flex-1 lg:w-64">
                        <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
                        <input
                            type="text"
                            placeholder="Search dishes..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="input-field py-2 pl-10"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={() => setVegOnly((v) => !v)}
                        className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${vegOnly
                            ? 'border-success/50 bg-success/15 text-success'
                            : 'border-border bg-surface text-secondary hover:border-success/40 hover:text-ink'
                            }`}
                    >
                        <Leaf className="h-4 w-4" /> Veg
                    </button>
                </div>
            </div>

            {/* Menu Grid */}
            {loading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                    {Array.from({ length: 6 }).map((_, idx) => (
                        <div key={idx} className="card overflow-hidden animate-pulse">
                            <div className="aspect-16/10 bg-elevated" />
                            <div className="space-y-3 p-5">
                                <div className="h-3 w-16 rounded bg-elevated" />
                                <div className="h-5 w-2/3 rounded bg-elevated" />
                                <div className="h-4 w-full rounded bg-elevated" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div className="card py-16 text-center">
                    <p className="text-sm text-secondary">No dishes match your filters.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                    {items.map((item) => {
                        const inCart = isInCart(item.id);
                        return (
                            <article
                                key={item.id}
                                className="card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-brand/50"
                            >
                                <Link
                                    to={`/menu/${item.id}`}
                                    state={{ item }}
                                    className="relative block aspect-16/10 w-full overflow-hidden bg-elevated"
                                >
                                    <img
                                        src={getFoodImageUrl(item.name, item.categoryName, item.imageUrl)}
                                        alt={item.name}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                    <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-transparent" />
                                    {item.isVegetarian && (
                                        <span className="badge-veg absolute right-3 top-3">
                                            <Leaf className="h-3 w-3" /> Veg
                                        </span>
                                    )}
                                </Link>

                                <div className="flex flex-1 flex-col justify-between p-4 text-left sm:p-5">
                                    <div className="min-w-0">
                                        <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                                            {item.categoryName}
                                        </span>
                                        <Link
                                            to={`/menu/${item.id}`}
                                            state={{ item }}
                                            className="mt-1.5 block min-w-0 text-lg font-bold leading-snug text-ink transition hover:text-brand"
                                        >
                                            <span className="line-clamp-1">{item.name}</span>
                                        </Link>
                                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-secondary">
                                            {item.description}
                                        </p>
                                    </div>

                                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4">
                                        <span className="text-xl font-bold tabular-nums text-ink">
                                            ${item.price.toFixed(2)}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => toggleItem(item)}
                                            className={
                                                inCart
                                                    ? 'group/btn inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-success/40 bg-success/15 px-4 py-2 text-sm font-semibold text-success transition hover:border-danger/50 hover:bg-danger/15 hover:text-danger cursor-pointer'
                                                    : 'btn-primary shrink-0 py-2'
                                            }
                                        >
                                            {inCart ? (
                                                <>
                                                    <Check className="h-4 w-4 group-hover/btn:hidden" />
                                                    <span className="group-hover/btn:hidden">Added</span>
                                                    <span className="hidden group-hover/btn:inline">Remove</span>
                                                </>
                                            ) : (
                                                <>
                                                    <Plus className="h-4 w-4" /> Add
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
}