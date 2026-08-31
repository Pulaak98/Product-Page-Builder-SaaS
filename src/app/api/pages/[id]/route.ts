import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { verifySessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

// DELETE /api/pages/[id] - Delete a page by ID (and cascade products/sections)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifySessionToken(token);
    if (!payload || !payload.workspaceId) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    const pageId = params.id;

    // Verify ownership
    const page = await db
      .selectFrom('pages')
      .select('id')
      .where('id', '=', pageId)
      .where('workspace_id', '=', payload.workspaceId)
      .executeTakeFirst();

    if (!page) {
      return NextResponse.json( { error: 'Page not found' }, { status: 404 });
    }

    // Delete page (Cascade deletes products and sections via FK constraints)
    await db
      .deleteFrom('pages')
      .where('id', '=', pageId)
      .execute();

    return NextResponse.json({
      success: true,
      message: 'Page deleted successfully',
    });
  } catch (error) {
    console.error('Delete page error:', error);
    return NextResponse.json( { error: 'Internal server error' }, { status: 500 });
  }
}