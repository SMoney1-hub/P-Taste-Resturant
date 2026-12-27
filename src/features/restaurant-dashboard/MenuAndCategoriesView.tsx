import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { usePlatform } from '../../contexts/PlatformContext';
import { productFormSchema } from '../../schemas';
import { formatNaira, koboToNaira, nairaToKobo } from '../../utils/commerce';
import { SafeImage } from '../../components/common/SafeImage';

export function MenuManagementView() {
  const { activeRestaurant, state, saveProduct, deleteOrArchiveProduct } = usePlatform();
  const categories = state.categories
    .filter((c) => c.restaurantId === activeRestaurant.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const products = state.products.filter((p) => p.restaurantId === activeRestaurant.id && !p.isArchived);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [description, setDescription] = useState('');
  const [priceNaira, setPriceNaira] = useState('3500');
  const [prepTimeMinutes, setPrepTimeMinutes] = useState('25');
  const [imageUrl, setImageUrl] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPopular, setIsPopular] = useState(false);
  const [isSamplePrice, setIsSamplePrice] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategoryId(categories[0]?.id ?? '');
    setDescription('');
    setPriceNaira('3500');
    setPrepTimeMinutes('25');
    setImageUrl('');
    setIsAvailable(true);
    setIsFeatured(false);
    setIsPopular(false);
    setIsSamplePrice(true);
    setError(null);
  };

  const handleEdit = (id: string) => {
    const p = products.find((item) => item.id === id);
    if (!p) return;
    setEditingId(p.id);
    setName(p.name);
    setCategoryId(p.categoryId);
    setDescription(p.description);
    setPriceNaira(String(koboToNaira(p.priceKobo)));
    setPrepTimeMinutes(String(p.prepTimeMinutes));
    setImageUrl(p.imageUrl);
    setIsAvailable(p.isAvailable);
    setIsFeatured(p.isFeatured);
    setIsPopular(p.isPopular);
    setIsSamplePrice(p.isSamplePrice);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = productFormSchema.safeParse({
      name,
      categoryId,
      description,
      priceNaira: Number(priceNaira),
      prepTimeMinutes: Number(prepTimeMinutes),
      isAvailable,
      isFeatured,
      isPopular,
      isSamplePrice,
      imageUrl,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Check product inputs.');
      return;
    }

    const existing = editingId ? products.find((p) => p.id === editingId) : undefined;
    saveProduct({
      id: editingId || undefined,
      restaurantId: activeRestaurant.id,
      categoryId: parsed.data.categoryId,
      name: parsed.data.name,
      description: parsed.data.description,
      priceKobo: nairaToKobo(parsed.data.priceNaira),
      imageUrl: parsed.data.imageUrl || '',
      variations: existing?.variations ?? [{ id: 'standard', label: 'Standard Pack', priceDeltaKobo: 0 }],
      extras: existing?.extras ?? [],
      isAvailable: parsed.data.isAvailable,
      isFeatured: parsed.data.isFeatured,
      isPopular: parsed.data.isPopular,
      isArchived: false,
      isSamplePrice: parsed.data.isSamplePrice,
      prepTimeMinutes: parsed.data.prepTimeMinutes,
    });
    resetForm();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Menu Management</h1>
        <p className="text-sm text-slate-600">Create dishes, adjust NGN prices, mark items sold out, and manage sample pricing flags.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">{editingId ? 'Edit Dish' : 'Add New Dish'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="prod-name" className="block text-xs font-medium text-slate-700">Dish name *</label>
            <input id="prod-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="prod-cat" className="block text-xs font-medium text-slate-700">Category *</label>
            <select id="prod-cat" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="prod-price" className="block text-xs font-medium text-slate-700">Price (NGN) *</label>
            <input id="prod-price" type="number" min="0" step="50" required value={priceNaira} onChange={(e) => setPriceNaira(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono tabular-nums" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="prod-desc" className="block text-xs font-medium text-slate-700">Description</label>
            <input id="prod-desc" type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="prod-img" className="block text-xs font-medium text-slate-700">Image URL (optional)</label>
            <input id="prod-img" type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="prod-prep" className="block text-xs font-medium text-slate-700">Prep time (min)</label>
            <input id="prod-prep" type="number" min="5" max="240" value={prepTimeMinutes} onChange={(e) => setPrepTimeMinutes(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs text-slate-700">
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isAvailable} onChange={(e) => setIsAvailable(e.target.checked)} /> Available</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Featured on homepage</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isPopular} onChange={(e) => setIsPopular(e.target.checked)} /> Popular</label>
          <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isSamplePrice} onChange={(e) => setIsSamplePrice(e.target.checked)} /> Mark as sample price</label>
        </div>

        {error && <p className="text-xs text-rose-600">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white rounded-lg" style={{ backgroundColor: activeRestaurant.primaryColor }}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {editingId ? 'Save Changes' : 'Add Dish'}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm} className="px-4 py-2 text-xs font-medium border border-slate-300 rounded-lg text-slate-700">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Dish</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium text-right">Price</th>
              <th className="py-3 px-4 font-medium">Availability</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((prod) => (
              <tr key={prod.id} className="hover:bg-slate-50">
                <td className="py-3 px-4 flex items-center gap-3">
                  <SafeImage src={prod.imageUrl} alt={prod.name} className="h-10 w-10 rounded-lg object-cover shrink-0" />
                  <div>
                    <p className="font-medium text-slate-900">{prod.name}</p>
                    {prod.isSamplePrice && <p className="text-[11px] text-slate-500">Sample price</p>}
                  </div>
                </td>
                <td className="py-3 px-4 text-slate-600">{categories.find((c) => c.id === prod.categoryId)?.name ?? '—'}</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">{formatNaira(prod.priceKobo)}</td>
                <td className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => saveProduct({ ...prod, isAvailable: !prod.isAvailable })}
                    className={`text-xs font-medium underline ${prod.isAvailable ? 'text-emerald-700' : 'text-rose-700'}`}
                  >
                    {prod.isAvailable ? 'Available' : 'Sold out'}
                  </button>
                </td>
                <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap">
                  <button type="button" onClick={() => handleEdit(prod.id)} className="text-xs font-medium text-slate-800 hover:underline">Edit</button>
                  <button type="button" onClick={() => deleteOrArchiveProduct(prod.id)} aria-label={`Archive ${prod.name}`} className="text-slate-400 hover:text-rose-600 inline-flex align-middle">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CategoriesView() {
  const { activeRestaurant, state, saveCategory, deleteCategory } = usePlatform();
  const categories = state.categories
    .filter((c) => c.restaurantId === activeRestaurant.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    saveCategory({
      restaurantId: activeRestaurant.id,
      name: name.trim(),
      description: description.trim(),
      sortOrder: categories.length + 1,
      isActive: true,
    });
    setName('');
    setDescription('');
  };

  const moveOrder = (catId: string, delta: number) => {
    const idx = categories.findIndex((c) => c.id === catId);
    const swapIdx = idx + delta;
    if (idx < 0 || swapIdx < 0 || swapIdx >= categories.length) return;
    const a = categories[idx];
    const b = categories[swapIdx];
    saveCategory({ ...a, sortOrder: b.sortOrder });
    saveCategory({ ...b, sortOrder: a.sortOrder });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Categories</h1>
        <p className="text-sm text-slate-600">Organize and reorder your storefront menu categories.</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row gap-3">
        <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Category name" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description (optional)" className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" className="px-4 py-2 text-xs font-semibold text-white rounded-lg whitespace-nowrap" style={{ backgroundColor: activeRestaurant.primaryColor }}>
          Add Category
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3 px-4 font-medium">Order</th>
              <th className="py-3 px-4 font-medium">Category</th>
              <th className="py-3 px-4 font-medium">Items</th>
              <th className="py-3 px-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.map((cat, idx) => {
              const itemCount = state.products.filter((p) => p.categoryId === cat.id && !p.isArchived).length;
              return (
                <tr key={cat.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-500">{cat.sortOrder}</td>
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-900">{cat.name}</p>
                    <p className="text-xs text-slate-500">{cat.description}</p>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums">{itemCount}</td>
                  <td className="py-3 px-4 text-right space-x-3 whitespace-nowrap text-xs">
                    <button type="button" disabled={idx === 0} onClick={() => moveOrder(cat.id, -1)} className="text-slate-600 disabled:opacity-30 hover:underline">Up</button>
                    <button type="button" disabled={idx === categories.length - 1} onClick={() => moveOrder(cat.id, 1)} className="text-slate-600 disabled:opacity-30 hover:underline">Down</button>
                    <button type="button" onClick={() => deleteCategory(cat.id)} className="text-rose-600 hover:underline">Delete</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
