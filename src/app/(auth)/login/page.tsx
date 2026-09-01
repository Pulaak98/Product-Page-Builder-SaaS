import React from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { LoginForm } from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Sign In | PageCraft SaaS',
  description: 'Sign in to your high-converting product page builder account.',
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your high-converting landing pages"
    >
      <LoginForm />
    </AuthLayout>
  );
}