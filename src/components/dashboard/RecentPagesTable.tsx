'use client';

import React from 'react';
import Link from 'next/link';

export interface PageItem {
  id: string;
  name: string;
  slug: string;
  status: 'DRAFT' | 'PUBLISHED' | 'UNPUBLISHED';
  preview_token: string;
  created_at: string;
}

interface RecentPagesTableProps {
  pages: PageItem[];
}

export function RecentPagesTable({ pages }: RecentPagesTableProps) {
  if (!pages || pages.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
        <p className="text-sm font-semibold text-gray-500">No landing pages created yet.</p>
        <Link
          href="/pages"
          className="inline-block mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
        >
          Create First Landing Page
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-bold text-gray-900 text-sm">Recent Landing Pages</h3>
        <Link href="/pages" className="text-xs font-bold text-blue-600 hover:underline">
          View All →
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-gray-600">
          <thead className="bg-gray-50 border-b border-gray-100 uppercase text-[10px] font-bold text-gray-400 tracking-wider">
            <tr>
              <th className="px-6 py-3">Page Name</th>
              <th className="px-6 py-3">URL Slug</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pages.map((page) => {
              const isPublished = page.status === 'PUBLISHED';
              return (
                <tr key={page.id} className="hover:bg-gray-50/80 transition">
                  <td className="px-6 py-4 font-bold text-gray-900">{page.name}</td>
                  <td className="px-6 py-4 text-gray-500 font-mono">/p/{page.slug}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        isPublished
                          ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                          : 'bg-gray-100 text-gray-600 border border-gray-200'
                      }`}
                    >
                      {page.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 space-x-2">
                    <Link
                      href={`/builder/${page.id}`}
                      className="px-3 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold rounded-lg transition"
                    >
                      Edit
                    </Link>
                    <a
                      href={`/p/${page.slug}?token=${page.preview_token}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1 border border-gray-200 text-gray-600 hover:bg-gray-50 font-semibold rounded-lg transition"
                    >
                      View
                    </a>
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
