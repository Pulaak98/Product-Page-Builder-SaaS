import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { ForgotPasswordSchema } from '@/lib/validations/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validated = ForgotPasswordSchema.parse(body);

    const user = await db
      .selectFrom('users')
      .select('id')
      .where('email', '=', validated.email.toLowerCase())
      .executeTakeFirst();

    // To prevent account enumeration, return success even if user is not found
    if (!user) {
      return NextResponse.json({
        success: true,
        message: 'If an account exists with that email, a password reset link has been sent.',
      });
    }

    // In a production app, generate a reset token and dispatch an email queue job
    return NextResponse.json({
      success: true,
      message: 'If an account exists with that email, a password reset link has been sent.',
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation failed', errors: error.errors }, { status: 400 });
    }
    console.error('Forgot Password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
