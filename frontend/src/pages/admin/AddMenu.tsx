import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import api, { getErrorMessage } from '../../api/client';
import type { MenuItem } from '../../types';

interface CategoryOption {
    id: number;
    name: string;
}

export default function AdminMenuCreatePage() {
    const navigate = useNavigate();
    const [categories, setCategories] = useState<CategoryOption[]>([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [categoryId, setCategoryId] = useState<number>(1);
    const [imageUrl, setImageUrl] = useState('');
    const [isVegetarian, setIsVegetarian] = useState(false);
    const [isAvailable, setIsAvailable] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get<MenuItem[]>('/menu').then(({ data }) => {
            const map = new Map<number, string>();
            data.forEach((m) => map.set(m.categoryId, m.categoryName));
            const list = Array.from(map, ([id, name]) => ({ id, name }));
            setCategories(list);
            if (list.length > 0) setCategoryId(list[0].id);
        });
    }, []);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');
        setSaving(true);
        try {
            await api.post('/menu', {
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
            setError(getErrorMessage(err, 'Failed to create menu item.'));
        } finally {
            setSaving(false);
        }
    };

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
                    <h2 className="text-xl font-bold">Add New Menu Item</h2>
                    <p className="text-xs text-secondary">This dish will immediately appear on the public menu.</p>
                </div>

                {error && <p className="alert-error">{error}</p>}

                <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-secondary">
                        Dish Name
                    </label>
                    <input
                        type="text"
                        required
                        placeholder="e.g. Grilled Ribeye Steak"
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
                        placeholder="Short description of ingredients and preparation..."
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
                            placeholder="18.50"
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
                        placeholder="https://images.unsplash.com/..."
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
                        <Plus className="h-4 w-4" /> {saving ? 'Creating...' : 'Create Dish'}
                    </button>
                </div>
            </form>
        </div>
    );
}