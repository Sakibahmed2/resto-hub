/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';
import { getFoodImageUrl } from '../../utils/foodImages';
import type { MenuItem } from '../../types';
import Pagination from '../../components/shared/Pagination';

const PAGE_SIZE = 6;

export default function AdminMenuPage() {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [page, setPage] = useState(1);

    const loadMenu = async () => {
        setError('');
        try {
            const { data } = await api.get<MenuItem[]>('/menu');
            setItems(data);
        } catch (err) {
            setError(getErrorMessage(err, 'Failed to load menu items.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMenu();
    }, []);

    const categories = ['All', ...Array.from(new Set(items.map((i) => i.categoryName)))];

    const filtered = items.filter((item) => {
        const matchesCat = categoryFilter === 'All' || item.categoryName === categoryFilter;
        const term = search.trim().toLowerCase();
        const matchesSearch =
            !term ||
            item.name.toLowerCase().includes(term) ||
            item.categoryName.toLowerCase().includes(term) ||
            (item.description ?? '').toLowerCase().includes(term);
        return matchesCat && matchesSearch;
    });

    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    const handleSearch = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleCategory = (value: string) => {
        setCategoryFilter(value);
        setPage(1);
    };

    const handleDelete = async (item: MenuItem) => {
        if (!window.confirm(`Delete "${item.name}" from the menu?`)) return;
        setError('');
        try {
            await api.delete(`/menu/${item.id}`);
            setItems((prev) => prev.filter((m) => m.id !== item.id));
        } catch (err) {
            setError(getErrorMessage(err, 'Could not delete menu item.'));
        }
    };

    return (
        <section className="card p-6 space-y-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h2 className="text-lg font-bold">
                        Menu Items ({filtered.length} / {items.length})
                    </h2>
                    <p className="text-xs text-secondary">Create, update, or remove dishes shown on your storefront.</p>
                </div>

                <Link to="/admin/menu/new" className="btn-primary self-start lg:self-auto">
                    <Plus className="h-4 w-4" /> Add Menu Item
                </Link>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
                    <input
                        type="text"
                        placeholder="Search dish, category, description..."
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="input-field py-2 pl-9"
                    />
                </div>
                <select
                    value={categoryFilter}
                    onChange={(e) => handleCategory(e.target.value)}
                    className="input-field py-2 sm:w-44"
                >
                    {categories.map((cat) => (
                        <option key={cat} value={cat}>
                            {cat === 'All' ? 'All Categories' : cat}
                        </option>
                    ))}
                </select>
            </div>

            {error && <p className="alert-error">{error}</p>}

            {loading ? (
                <p className="py-10 text-center text-sm text-muted">Loading menu...</p>
            ) : (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] text-left text-sm">
                            <thead>
                                <tr className="border-b border-border text-xs uppercase tracking-wider text-muted">
                                    <th className="pb-3 pr-4">Dish</th>
                                    <th className="pb-3 pr-4">Category</th>
                                    <th className="pb-3 pr-4">Price</th>
                                    <th className="pb-3 pr-4">Dietary</th>
                                    <th className="pb-3 pr-4">Status</th>
                                    <th className="pb-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/70">
                                {paginated.map((item) => (
                                    <tr key={item.id} className="hover:bg-elevated/50 transition">
                                        <td className="py-3.5 pr-4">
                                            <div className="flex items-center gap-3">
                                                <img
                                                    src={getFoodImageUrl(item.name, item.categoryName, item.imageUrl)}
                                                    alt={item.name}
                                                    className="h-11 w-11 rounded-xl object-cover bg-elevated shrink-0"
                                                />
                                                <div className="min-w-0">
                                                    <p className="truncate font-semibold text-ink">{item.name}</p>
                                                    <p className="truncate max-w-xs text-xs text-secondary">{item.description}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3.5 pr-4 text-secondary">{item.categoryName}</td>
                                        <td className="py-3.5 pr-4 font-semibold tabular-nums text-brand">
                                            ${item.price.toFixed(2)}
                                        </td>
                                        <td className="py-3.5 pr-4 text-xs text-secondary">
                                            {item.isVegetarian ? 'Vegetarian' : 'Non-Veg'}
                                        </td>
                                        <td className="py-3.5 pr-4">
                                            <span
                                                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${item.isAvailable
                                                    ? 'border-success/35 bg-success/15 text-success'
                                                    : 'border-danger/35 bg-danger/15 text-danger'
                                                    }`}
                                            >
                                                {item.isAvailable ? 'Available' : 'Hidden'}
                                            </span>
                                        </td>
                                        <td className="py-3.5 text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Link
                                                    to={`/admin/menu/${item.id}/edit`}
                                                    state={{ item }}
                                                    className="rounded-lg border border-border bg-elevated p-2 text-ink transition hover:border-brand/50 hover:text-brand"
                                                    title="Edit item"
                                                >
                                                    <Pencil className="h-3.5 w-3.5" />
                                                </Link>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(item)}
                                                    className="rounded-lg border border-border bg-elevated p-2 text-secondary transition hover:border-danger/50 hover:text-danger cursor-pointer"
                                                    title="Delete item"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {paginated.length === 0 && (
                            <p className="py-10 text-center text-sm text-muted">
                                No menu items match your search or category filter.
                            </p>
                        )}
                    </div>

                    <Pagination
                        currentPage={page}
                        totalItems={filtered.length}
                        pageSize={PAGE_SIZE}
                        onPageChange={setPage}
                    />
                </>
            )}
        </section>
    );
}