import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import { SignupSchema } from '@/lib/validations/auth';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = SignupSchema.parse(body);

    const existingUser = await db
      .selectFrom('users')
      .select('id')
      .where('email', '=', validated.email.toLowerCase())
      .executeTakeFirst();

    if (existingUser) {
      return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
    }

    const userId = crypto.randomUUID();
    const workspaceId = crypto.randomUUID();
    const passwordHash = await hashPassword(validated.password);
    const workspaceSlug = `workspace-${userId.slice(0, 8)}`;

    await db
      .insertInto('users')
      .values({
        id: userId,
        name: validated.name,
        email: validated.email.toLowerCase(),
        password_hash: passwordHash,
        google_id: null,
        avatar_url: null,
      })
      .execute();

    await db
      .insertInto('workspaces')
      .values({
        id: workspaceId,
        owner_id: userId,
        name: `${validated.name}'s Workspace`,
        slug: workspaceSlug,
      })
      .execute();

    const token = createSessionToken({
      userId,
      email: validated.email.toLowerCase(),
      name: validated.name,
      workspaceId,
    });

    const response = NextResponse.json({
      success: true,
      user: { id: userId, name: validated.name, email: validated.email.toLowerCase() },
      workspaceId,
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
      return NextResponse.json( { error: 'Validation failed', errors: error.errors }, { status: 400 });
    }
    console.error('Signup error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}