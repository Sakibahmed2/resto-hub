import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';
import type { MenuItem } from '../../types';

interface CategoryOption {
    id: number;
    name: string;
}

export default function AdminMenuEditPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const stateItem = (location.state as { item?: MenuItem } | null)?.item ?? null;

    const [categories, setCategories] = useState<CategoryOption[]>([]);
    const [name, setName] = useState(stateItem?.name ?? '');
    const [description, setDescription] = useState(stateItem?.description ?? '');
    const [price, setPrice] = useState(stateItem ? String(stateItem.price) : '');
    const [categoryId, setCategoryId] = useState<number>(stateItem?.categoryId ?? 1);
    const [imageUrl, setImageUrl] = useState(stateItem?.imageUrl ?? '');
    const [isVegetarian, setIsVegetarian] = useState(stateItem?.isVegetarian ?? false);
    const [isAvailable, setIsAvailable] = useState(stateItem?.isAvailable ?? true);
    const [loading, setLoading] = useState(!stateItem);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get<MenuItem[]>('/menu').then(({ data }) => {
            const map = new Map<number, string>();
            data.forEach((m) => map.set(m.categoryId, m.categoryName));
            setCategories(Array.from(map, ([cid, cname]) => ({ id: cid, name: cname })));

            const found = data.find((m) => m.id === Number(id));
            if (found) {
                setName(found.name);
                setDescription(found.description ?? '');
                setPrice(String(found.price));
                setCategoryId(found.categoryId);
                setImageUrl(found.imageUrl ?? '');
                setIsVegetarian(found.isVegetarian);
                setIsAvailable(found.isAvailable);
            } else {
                setError('Menu item not found.');
            }
            setLoading(false);
        });
    }, [id]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            await api.put(`/menu/${id}`, {
                name: name.trim(),
                description: description.trim(),
                price: Number(price),
                categoryId,
                imageUrl: imageUrl.trim() || null,
                isVegetarian,
                isAvailable,
            });
            navigate('/admin/menu');
        } catch (err) {
            setError(getErrorMessage(err, 'Failed to update menu item.'));
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p className="py-12 text-center text-sm text-muted">Loading menu item...</p>;
    }

    return (
        <div className="mx-auto max-w-2xl space-y-5">
            <Link
                to="/admin/menu"
                className="inline-flex items-center gap-2 text-sm font-medium text-secondary hover:text-brand"
            >
                <ArrowLeft className="h-4 w-4" /> Back to Menu
            </Link>

            <form onSubmit={handleSubmit} className="card p-6 sm:p-7 space-y-5">
                <div>
                    <h2 className="text-xl font-bold">Edit Menu Item</h2>
                    <p className="text-xs text-secondary">Update details, pricing, or availability for item #{id}.</p>
                </div>

                {error && <p className="alert-error">{error}</p>}

                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                        Dish Name
                    </label>
                    <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="input-field"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                        Description
                    </label>
                    <textarea
                        rows={3}
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="input-field"
                    />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                            Price ($)
                        </label>
                        <input
                            type="number"
                            required
                            min="0.01"
                            step="0.01"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            className="input-field"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                            Category
                        </label>
                        <select
                            value={categoryId}
                            onChange={(e) => setCategoryId(Number(e.target.value))}
                            className="input-field"
                        >
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                        Image URL (Optional)
                    </label>
                    <input
                        type="url"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="input-field"
                    />
                </div>

                <div className="flex flex-wrap gap-6 pt-1 text-sm">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isVegetarian}
                            onChange={(e) => setIsVegetarian(e.target.checked)}
                            className="h-4 w-4 accent-brand"
                        />
                        Vegetarian
                    </label>

                    <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={isAvailable}
                            onChange={(e) => setIsAvailable(e.target.checked)}
                            className="h-4 w-4 accent-brand"
                        />
                        Available for ordering
                    </label>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-border pt-5">
                    <Link to="/admin/menu" className="btn-secondary">Cancel</Link>
                    <button type="submit" disabled={saving} className="btn-primary">
                        <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}