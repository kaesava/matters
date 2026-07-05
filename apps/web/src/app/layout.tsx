import React from 'react';
import { ClerkProvider } from '@clerk/nextjs';
import { TRPCProvider } from '../trpc/Provider';
import './globals.css';

export const metadata = {
  title: 'Matters',
  description: 'Multi-tenant client management portal',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      appearance={{
        variables: {
          colorPrimary: '#4F46E5', // Indigo-600
          colorBackground: '#FFFFFF',
          colorDanger: '#ef4444',
          borderRadius: '8px',
        },
        elements: {
          cardBox: 'border border-slate-200 rounded-lg shadow-sm',
          formButtonPrimary:
            'hover:opacity-90 transition-opacity font-semibold rounded-lg bg-indigo-600 text-white border border-transparent shadow-sm',
        },
      }}
    >
      <html lang="en">
        <body className="bg-slate-50 text-slate-900 font-sans antialiased min-h-screen">
          <TRPCProvider>{children}</TRPCProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
