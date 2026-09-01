'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CreatePageModal } from '@/components/pages/CreatePageModal';

interface PageItem {
  id: string;
  name: string;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';
  preview_token: string;
  created_at: string;
}

export default function PagesManagementPage() {
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const fetchPages = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/pages');
      if (res.ok) {
        const data = await res.json();
        setPages(data.pages || []);
      }
    } catch (err) {
      console.error('Failed to fetch pages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      const res = await fetch(`/api/pages/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setPages(pages.filter((p) => p.id !== id));
      } else {
        alert('Failed to delete page.');
      }
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const filteredPages = pages.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight">Landing Pages</h2>
          <p className="text-xs text-gray-500 mt-1">Manage and publish all your product landing pages.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition flex items-center space-x-1.5 self-start sm:self-auto"
        >
          <span className="text-sm">+</span>
          <span>Create New Page</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white border border-gray-200 rounded-2xl p-3 shadow-sm flex items-center space-x-3">
        <span className="text-gray-400 text-sm pl-2">🔍</span>
        <input
          type="text"
          placeholder="Search landing pages by title or slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs text-gray-900 focus:outline-none"
        />
      </div>

      {/* Pages Grid / Table */}
      {loading ? (
        <div className="py-12 text-center text-xs font-semibold text-gray-400">Loading pages...</div>
      ) : filteredPages.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-3xl p-12 text-center space-y-3">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-bold text-xl mx-auto">
            📄
          </div>
          <h3 className="font-bold text-sm text-gray-900">No landing pages found</h3>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            {search ? 'No pages match your search query.' : 'Create your first product landing page to start accepting orders.'}
          </p>
          {!search && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="mt-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition"
            >
              + Create Landing Page
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPages.map((page) => {
            const isPublished = page.status === 'PUBLISHED';
            return (
              <div
                key={page.id}
                className="bg-white border border-gray-200/80 rounded-3xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        isPublished
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'bg-gray-100 text-gray-600 border border-gray-200'
                      }`}
                    >
                      {page.status}
                    </span>
                    <button
                      onClick={() => handleDelete(page.id, page.name)}
                      className="text-gray-300 hover:text-red-600 text-xs transition p-1"
                      title="Delete Page"
                    >
                      🗑
                    </button>
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900 text-base">{page.name}</h3>
                    <p className="text-xs font-mono text-gray-400 mt-1 truncate">
                      app.com/p/{page.slug}
                    </p>
                  </div>
                </div>

                <div className="pt-5 mt-5 border-t border-gray-100 flex items-center justify-between">
                  <a
                    href={`/p/${page.slug}?token=${page.preview_token}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-semibold text-gray-500 hover:text-gray-900 transition"
                  >
                    View Live ↗
                  </a>
                  <Link
                    href={`/builder/${page.id}`}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-sm transition"
                  >
                    Open Builder
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      <CreatePageModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchPages}
      />
    </div>
  );
}
