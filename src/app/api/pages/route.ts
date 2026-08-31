import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import { CreatePageSchema } from '@/lib/validations/page';
import crypto from 'crypto';

// GET /api/pages - List all pages with optional search and status filters
export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifySessionToken(token);
    if (!payload || !payload.workspaceId) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search');
    const status = searchParams.get('status');

    let query = db
      .selectFrom('pages')
      .leftJoin('products', 'products.page_id', 'pages.id')
      .select([
        'pages.id',
        'pages.workspace_id',
        'pages.name',
        'pages.slug',
        'pages.status',
        'pages.preview_token',
        'pages.theme_json',
        'pages.created_at',
        'pages.updated_at',
        'products.id as product_id',
        'products.name as product_name',
        'products.base_price',
        'products.currency',
      ])
      .where('pages.workspace_id', '=', payload.workspaceId);

    if (search) {
      query = query.where('pages.name', 'ilike', `%${search}%`);
    }

    if (status) {
      query = query.where('pages.status', '=', status as any);
    }

    const pages = await query
      .orderBy('pages.created_at', 'desc')
      .execute();

    return NextResponse.json({ success: true, pages });
  } catch (error) {
    console.error('List pages error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST /api/pages - Create new page & auto-create default product
export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifySessionToken(token);
    if (!payload || !payload.workspaceId) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    const body = await req.json();
    const validated = CreatePageSchema.parse(body);

    // Check slug uniqueness within workspace
    const existing = await db
      .selectFrom('pages')
      .select('id')
      .where('workspace_id', '=', payload.workspaceId)
      .where('slug', '=', validated.slug)
      .executeTakeFirst();

    if (existing) {
      return NextResponse.json({ error: 'A page with this slug already exists in your workspace' }, { status: 400 });
    }

    const pageId = crypto.randomUUID();
    const productId = crypto.randomUUID();
    const previewToken = crypto.randomBytes(32).toString('hex');

    // Insert Page
    const page = await db
      .insertInto('pages')
      .values({
        id: pageId,
        workspace_id: payload.workspaceId,
        name: validated.name,
        slug: validated.slug,
        status: 'DRAFT',
        preview_token: previewToken,
        theme_json: JSON.stringify(validated.themeJson || {}),
      })
      .returningAll()
      .executeTakeFirstOrThrow();

    // Auto-create default Product (1 Page = 1 Product constraint)
    await db
      .insertInto('products')
      .values({
        id: productId,
        page_id: pageId,
        workspace_id: payload.workspaceId,
        name: validated.name,
        currency: 'USD',
        base_price: 0,
        min_qty: 1,
      })
      .execute();

    return NextResponse.json({
      success: true,
      page,
      productId,
    }, { status: 201 });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation failed', errors: error.errors }, { status: 400 });
    }
    console.error('Create page error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}