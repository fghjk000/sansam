import React from 'react';
import LoginForm from '@/features/login/components/LoginForm';

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center space-y-15">
      <h1 className="text-2xl">LOGIN</h1>
      <LoginForm />
    </div>
  );
}
