'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

interface CreatePageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function CreatePageModal({ isOpen, onClose, onSuccess }: CreatePageModalProps) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [productName, setProductName] = useState('');
  const [basePrice, setBasePrice] = useState(89);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!productName) {
      setProductName(val ? `${val} Product` : '');
    }
    const autoSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
    setSlug(autoSlug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !slug) {
      setError('Page name and URL slug are required.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/pages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug,
          productName: productName || `${name} Product`,
          basePrice: Number(basePrice) || 89,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to create page');
      }

      onClose();
      if (onSuccess) onSuccess();
      router.push(`/builder/${data.page.id}`);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 relative animate-in fade-in zoom-in duration-200">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-sm font-bold"
        >
          ✕
        </button>

        <div className="mb-5">
          <h3 className="text-lg font-black text-gray-900">Create New Landing Page</h3>
          <p className="text-xs text-gray-500 mt-1">
            Set up your product landing page and auto-linked COD product.
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-gray-700 font-bold mb-1">Page Title</label>
            <input
              type="text"
              required
              placeholder="e.g. AeroPods Pro Promo"
              value={name}
              onChange={handleNameChange}
              className="w-full border border-gray-200 rounded-xl p-3 text-xs focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-bold mb-1">URL Slug</label>
            <div className="flex items-center border border-gray-200 rounded-xl px-3 bg-gray-50 text-gray-400 font-mono text-xs">
              <span>app.com/p/</span>
              <input
                type="text"
                required
                placeholder="aeropods-pro-promo"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full bg-transparent p-3 text-gray-900 font-mono focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-gray-700 font-bold mb-1">Product Name</label>
              <input
                type="text"
                placeholder="AeroPods Pro"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full border border-gray-200 rounded-xl p-3 text-xs focus:border-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-1">Base Price ($)</label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={basePrice}
                onChange={(e) => setBasePrice(parseFloat(e.target.value))}
                className="w-full border border-gray-200 rounded-xl p-3 text-xs focus:border-blue-500 outline-none font-extrabold"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end space-x-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-200 text-gray-600 font-bold text-xs rounded-xl hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-extrabold text-xs rounded-xl shadow-md transition"
            >
              {loading ? 'Creating...' : 'Create & Edit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
