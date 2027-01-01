/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { Search, Leaf, Plus, Check } from 'lucide-react';
import api from '../../api/client';
import { useCart } from '../../context/CartContext';
import { getFoodImageUrl } from '../../utils/foodImages';
import type { MenuCategory, MenuItem } from '../../types';
import { Link } from 'react-router-dom';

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
        <main className="mx-auto max-w-6xl px-4 py-10">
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

            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={() => setSelectedCat('')}
                        className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-200 cursor-pointer ${selectedCat === ''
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
                            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-200 cursor-pointer ${selectedCat === String(cat.id)
                                ? 'border-transparent bg-brand text-bg font-semibold shadow-sm shadow-brand/25'
                                : 'border-border bg-surface text-secondary hover:border-brand/50 hover:text-ink'
                                }`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-2.5">
                    <div className="relative flex-1 sm:w-64">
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
                        className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${vegOnly
                            ? 'border-success/50 bg-success/15 text-success'
                            : 'border-border bg-surface text-secondary hover:border-success/40 hover:text-ink'
                            }`}
                    >
                        <Leaf className="h-4 w-4" /> Veg
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                        <article
                            key={item.id}
                            className="card group flex flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-brand/50"
                        >
                            <div className="relative aspect-16/10 w-full overflow-hidden bg-elevated">
                                <Link to={`/menu/${item.id}`}>
                                    <img
                                        src={getFoodImageUrl(item.name, item.categoryName, item.imageUrl)}
                                        alt={item.name}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                </Link>
                                <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/55 via-transparent to-transparent" />
                                {item.isVegetarian && (
                                    <span className="badge-veg absolute right-3 top-3">
                                        <Leaf className="h-3 w-3" /> Veg
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-1 flex-col justify-between p-5 text-left">
                                <div>
                                    <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                                        {item.categoryName}
                                    </span>
                                    <h3 className="mt-1.5 text-lg font-bold leading-snug text-ink">{item.name}</h3>
                                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-secondary">
                                        {item.description}
                                    </p>
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                                    <span className="text-xl font-bold tabular-nums text-ink">
                                        ${item.price.toFixed(2)}
                                    </span>

                                    {(() => {
                                        const inCart = isInCart(item.id);
                                        return (
                                            <button
                                                type="button"
                                                onClick={() => toggleItem(item)}
                                                className={
                                                    inCart
                                                        ? 'group/btn inline-flex items-center gap-1.5 rounded-xl border border-success/40 bg-success/15 px-4 py-2 text-sm font-semibold text-success transition hover:border-danger/50 hover:bg-danger/15 hover:text-danger cursor-pointer'
                                                        : 'btn-primary py-2'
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
                                        );
                                    })()}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )
            }
        </main >
    );
}