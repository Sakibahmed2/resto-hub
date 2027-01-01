/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Flame, Leaf, Minus, Plus, ShoppingBag } from 'lucide-react';
import type { MenuItem } from '../../types';
import { useCart } from '../../context/CartContext';
import api from '../../api/client';
import { getFoodImageUrl } from '../../utils/foodImages';

export default function MenuDetailsPage() {
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const stateItem = (location.state as { item?: MenuItem } | null)?.item ?? null;

    const [item, setItem] = useState<MenuItem | null>(stateItem);
    const [related, setRelated] = useState<MenuItem[]>([]);
    const [qty, setQty] = useState(1);
    const [loading, setLoading] = useState(!stateItem);
    const [added, setAdded] = useState(false);
    const { addItem } = useCart();

    useEffect(() => {
        setQty(1);
        setAdded(false);
        setLoading(!stateItem || stateItem.id !== Number(id));

        api
            .get<MenuItem[]>('/menu')
            .then((res) => {
                const found = res.data.find((m) => m.id === Number(id)) ?? null;
                setItem(found);
                if (found) {
                    setRelated(res.data.filter((m) => m.categoryId === found.categoryId && m.id !== found.id).slice(0, 3));
                }
            })
            .finally(() => setLoading(false));
    }, [id]);

    const handleAdd = () => {
        if (!item) return;
        addItem(item, qty);
        setAdded(true);
        setTimeout(() => setAdded(false), 1800);
    };

    if (loading) {
        return (
            <main className="mx-auto max-w-5xl px-4 py-10">
                <div className="card grid gap-8 p-6 lg:grid-cols-2 animate-pulse">
                    <div className="aspect-4/3 rounded-xl bg-elevated" />
                    <div className="space-y-4 py-4">
                        <div className="h-4 w-24 rounded bg-elevated" />
                        <div className="h-8 w-3/4 rounded bg-elevated" />
                        <div className="h-20 w-full rounded bg-elevated" />
                    </div>
                </div>
            </main>
        );
    }

    if (!item) {
        return (
            <main className="mx-auto max-w-xl px-4 py-20 text-center">
                <h1 className="text-2xl font-bold">Dish not found</h1>
                <p className="mt-2 text-sm text-secondary">This menu item may have been removed or is unavailable.</p>
                <Link to="/" className="btn-primary mt-6">
                    <ArrowLeft className="h-4 w-4" /> Back to Menu
                </Link>
            </main>
        );
    }

    return (
        <main className="mx-auto max-w-5xl px-4 py-10 space-y-12">
            <div>
                <Link
                    to="/"
                    className="inline-flex items-center gap-2 text-sm font-medium text-secondary transition hover:text-brand"
                >
                    <ArrowLeft className="h-4 w-4" /> Back to Menu
                </Link>

                <div className="card mt-5 overflow-hidden grid lg:grid-cols-2">
                    {/* Image */}
                    <div className="relative aspect-4/3 w-full overflow-hidden bg-elevated lg:aspect-auto lg:min-h-[420px]">
                        <img
                            src={getFoodImageUrl(item.name, item.categoryName, item.imageUrl)}
                            alt={item.name}
                            className="h-full w-full object-cover"
                        />
                        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />
                        {item.isVegetarian && (
                            <span className="badge-veg absolute left-4 top-4">
                                <Leaf className="h-3.5 w-3.5" /> Vegetarian
                            </span>
                        )}
                    </div>

                    {/* Details */}
                    <div className="flex flex-col justify-between p-6 sm:p-8">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full border border-brand/35 bg-brand/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand">
                                    {item.categoryName}
                                </span>
                                <span
                                    className={`rounded-full border px-3 py-1 text-xs font-semibold ${item.isAvailable
                                        ? 'border-success/35 bg-success/15 text-success'
                                        : 'border-danger/35 bg-danger/15 text-danger'
                                        }`}
                                >
                                    {item.isAvailable ? 'Available Now' : 'Currently Unavailable'}
                                </span>
                            </div>

                            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{item.name}</h1>

                            <p className="mt-4 text-sm leading-relaxed text-secondary">
                                {item.description || 'Prepared fresh to order using seasonal ingredients by our kitchen team.'}
                            </p>

                            <div className="mt-6 grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-border bg-elevated p-3.5">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Dietary</p>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
                                        {item.isVegetarian ? (
                                            <>
                                                <Leaf className="h-4 w-4 text-success" /> Vegetarian
                                            </>
                                        ) : (
                                            <>
                                                <Flame className="h-4 w-4 text-brand" /> Classic / Non-Veg
                                            </>
                                        )}
                                    </p>
                                </div>
                                <div className="rounded-xl border border-border bg-elevated p-3.5">
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Price</p>
                                    <p className="mt-1 text-sm font-bold tabular-nums text-brand">
                                        ${item.price.toFixed(2)} / serving
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-8 space-y-4 border-t border-border pt-6">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-secondary">Quantity</span>
                                <div className="flex items-center gap-3 rounded-xl border border-border bg-elevated p-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                                        className="rounded-lg bg-surface p-2 text-ink transition hover:text-brand cursor-pointer"
                                    >
                                        <Minus className="h-4 w-4" />
                                    </button>
                                    <span className="w-8 text-center text-base font-bold tabular-nums">{qty}</span>
                                    <button
                                        type="button"
                                        onClick={() => setQty((q) => Math.min(20, q + 1))}
                                        className="rounded-lg bg-surface p-2 text-ink transition hover:text-brand cursor-pointer"
                                    >
                                        <Plus className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={!item.isAvailable}
                                onClick={handleAdd}
                                className={`w-full py-3.5 ${added ? 'inline-flex items-center justify-center gap-2 rounded-xl bg-success px-4 text-sm font-semibold text-bg' : 'btn-primary'}`}
                            >
                                {added ? (
                                    <>
                                        <Check className="h-4 w-4" /> Added {qty} to Cart
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag className="h-4 w-4" /> Add to Cart • ${(item.price * qty).toFixed(2)}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {related.length > 0 && (
                <section>
                    <h2 className="mb-4 text-xl font-bold">More in {item.categoryName}</h2>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {related.map((r) => (
                            <Link
                                key={r.id}
                                to={`/menu/${r.id}`}
                                state={{ item: r }}
                                className="card group overflow-hidden transition hover:-translate-y-1 hover:border-brand/50"
                            >
                                <div className="aspect-16/10 overflow-hidden bg-elevated">
                                    <img
                                        src={getFoodImageUrl(r.name, r.categoryName, r.imageUrl)}
                                        alt={r.name}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                    />
                                </div>
                                <div className="flex items-center justify-between p-4">
                                    <p className="font-semibold text-ink">{r.name}</p>
                                    <span className="font-bold tabular-nums text-brand">${r.price.toFixed(2)}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
}