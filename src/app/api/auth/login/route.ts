import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { comparePassword, createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import { LoginSchema } from '@/lib/validations/auth';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = LoginSchema.parse(body);

    const user = await db
      .selectFrom('users')
      .selectAll()
      .where('email', '=', validated.email.toLowerCase())
      .executeTakeFirst();

    if (!user || !user.password_hash) {
      return NextResponse.json( { error: 'Invalid email or password' }, { status: 401 });
    }

    const isValidPassword = await comparePassword(validated.password, user.password_hash);
    if (!isValidPassword) {
      return NextResponse.json( { error: 'Invalid email or password' }, { status: 401 });
    }

    let workspace = await db
      .selectFrom('workspaces')
      .select('id')
      .where('owner_id', '=', user.id)
      .executeTakeFirst();

    let workspaceId = workspace?.id;
    if (!workspaceId) {
      workspaceId = crypto.randomUUID();
      await db.insertInto('workspaces').values({
        id: workspaceId,
        owner_id: user.id,
        name: user.name + ' Workspace',
        slug: 'workspace-' + user.id.slice(0, 8),
      }).execute();
    }

    const token = createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      workspaceId,
    });

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatar_url },
      workspaceId,
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '.',
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation failed', errors: error.errors }, { status: 400 });
    }
    console.error('Login error:', error);
    return NextResponse.json( { error: 'Internal server error' }, { status: 500 });
  }
}