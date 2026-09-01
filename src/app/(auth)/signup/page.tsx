import React from 'react';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { SignupForm } from '@/components/auth/SignupForm';

export const metadata = {
  title: 'Create Account | PageCraft SaaS',
  description: 'Create a new PageCraft Design account to start building landing pages.',

};

export default function SignupPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start building high-converting landing pages in minutes"
    >
      <SignupForm />
    </AuthLayout>
  );
}