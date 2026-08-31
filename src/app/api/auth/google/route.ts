import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import { GoogleAuthSchema } from '@/lib/validations/auth';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = GoogleAuthSchema.parse(body);

    let user = await db
      .selectFrom('users')
      .selectAll()
      .where((eb) => eb.or([
        eb('google_id', '=', validated.googleId),
        eb('email', '=', validated.email.toLowerCase()),
      ]))
      .executeTakeFirst();

    let userId: string;

    if (user) {
      userId = user.id;
      if (!user.google_id || validated.avatarUrl) {
        await db
          .updateTable('users')
          .set({
            google_id: user.google_id || validated.googleId,
            avatar_url: validated.avatarUrl || user.avatar_url,
            updated_at: new Date(),
          })
          .where('id', '=', userId)
          .execute();
      }
    } else {
      userId = crypto.randomUUID();
      const workspaceId = crypto.randomUUID();

      await db.insertInto('users').values({
        id: userId,
        name: validated.name,
        email: validated.email.toLowerCase(),
        password_hash: null,
        google_id: validated.googleId,
        avatar_url: validated.avatarUrl || null,
      }).execute();

      await db.insertInto('workspaces').values({
        id: workspaceId,
        owner_id: userId,
        name: validated.name + ' Workspace',
        slug: 'workspace-' + userId.slice(0, 8),
      }).execute();
    }

    let workspace = await db
      .selectFrom('workspaces')
      .select('id')
      .where('owner_id', '=', userId)
      .executeTakeFirst();

    console.log('Google Auth success');

    const workspaceSlug = workspace?.id || userId;

    const token = createSessionToken({
      userId,
      email: validated.email.toLowerCase(),
      name: validated.name,
      workspaceId: workspaceSlug,
    });

    const response = NextResponse.json({
      success: true,
      user: { id: userId, name: validated.name, email: validated.email.toLowerCase(), avatarUrl: validated.avatarUrl },
      workspaceId: workspaceSlug,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation failed', errors: error.errors }, { status: 400 });
    }
    console.error('Google Auth error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}