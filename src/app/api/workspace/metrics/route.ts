import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import { sql } from 'kysely';

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifySessionToken(token);
    if (!payload || !payload.workspaceId) {
      return NextResponse.json({ error: 'Invalid or expired session' }, { status: 401 });
    }

    const workspaceId = payload.workspaceId;

    // 1. Total Pages & Published Pages
    const pageStats = await db
      .selectFrom('pages')
      .select([
        sql<number>`count(*)::int`.as('total_pages'),
        sql<number>`count(case when status = 'PUBLISHED' then 1 end)::int`.as('published_pages'),
      ])
      .where('workspace_id', '=', workspaceId)
      .executeTakeFirst();

    // 2. Visitors (Distinct visitors from analytics_events)
    const visitorStats = await db
      .selectFrom('analytics_events')
      .select([
        sql<number>`count(distinct visitor_id)::int`.as('total_visitors'),
      ])
      .where('workspace_id', '=', workspaceId)
      .where('event_type', '=', 'page_view')
      .executeTakeFirst();

    // 3. Total Orders & Revenue
    const orderStats = await db
      .selectFrom('orders')
      .select([
        sql<number>`count(*)::int`.as('total_orders'),
        sql<number>`coalesce(sum(final_total), 0)::float`.as('total_revenue'),
      ])
      .where('workspace_id', '=', workspaceId)
      .executeTakeFirst();

    const totalPages = pageStats?.total_pages || 0;
    const publishedPages = pageStats?.published_pages || 0;
    const totalVisitors = visitorStats?.total_visitors || 0;
    const totalOrders = orderStats?.total_orders || 0;
    const totalRevenue = orderStats?.total_revenue || 0;

    const conversionRate = totalVisitors > 0
      ? Number(((totalOrders / totalVisitors) * 100).toFixed(2))
      : 0;

    return NextResponse.json({
      success: true,
      metrics: {
        totalPages,
        publishedPages,
        totalVisitors,
        totalOrders,
        totalRevenue,
        conversionRate,
      },
    });
  } catch (error) {
    console.error('Workspace Metrics error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}