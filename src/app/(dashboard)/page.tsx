'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MetricsCard } from '@/components/dashboard/MetricsCard';
import { RecentPagesTable, PageItem } from '@/components/dashboard/RecentPagesTable';

interface MetricsData {
  totalPages: number;
  publishedPages: number;
  totalViews: number;
  totalOrders: number;
  totalRevenue: number;
  conversionRate: string;
}

export default function DashboardOverviewPage() {
  const [metrics, setMetrics] = useState<MetricsData>({
    totalPages: 0,
    publishedPages: 0,
    totalViews: 0,
    totalOrders: 0,
    totalRevenue: 0,
    conversionRate: '0.0%',
  });
  const [pages, setPages] = useState<PageItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [metricsRes, pagesRes] = await Promise.all([
          fetch('/api/workspace/metrics'),
          fetch('/api/pages'),
        ]);

        if (metricsRes.ok) {
          const metricsJson = await metricsRes.json();
          if (metricsJson.metrics) {
            setMetrics(metricsJson.metrics);
          }
        }

        if (pagesRes.ok) {
          const pagesJson = await pagesRes.json();
          if (pagesJson.pages) {
            setPages(pagesJson.pages);
          }
        }
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="relative z-10 space-y-2">
          <span className="bg-blue-500/30 text-blue-100 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-blue-400/20">
            Workspace Overview
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Welcome to PageCraft Studio</h2>
          <p className="text-blue-100 text-xs sm:text-sm max-w-xl leading-relaxed">
            Build high-converting product landing pages with instant Cash on Delivery checkout flows in minutes.
          </p>
        </div>
        <div className="relative z-10 flex items-center space-x-3">
          <Link
            href="/pages"
            className="px-6 py-3 bg-white hover:bg-blue-50 text-blue-600 font-extrabold text-xs rounded-2xl shadow-md transition"
          >
            + Create New Page
          </Link>
        </div>
      </div>

      {/* Metrics Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <MetricsCard
          title="Total Pages"
          value={loading ? '...' : metrics.totalPages}
          icon="📄"
          subtitle={`${metrics.publishedPages} Published`}
        />
        <MetricsCard
          title="Page Views"
          value={loading ? '...' : metrics.totalViews.toLocaleString()}
          icon="👁"
          change="+12%"
          isPositive={true}
        />
        <MetricsCard
          title="COD Orders"
          value={loading ? '...' : metrics.totalOrders}
          icon="🛒"
          subtitle={`$${metrics.totalRevenue.toFixed(2)} Revenue`}
        />
        <MetricsCard
          title="Conversion Rate"
          value={loading ? '...' : metrics.conversionRate}
          icon="📈"
          change="+2.4%"
          isPositive={true}
        />
      </div>

      {/* Recent Landing Pages Table */}
      <RecentPagesTable pages={pages} />
    </div>
  );
}
