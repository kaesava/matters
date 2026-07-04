'use client';

import './globals.css';
import { t } from '@matters/i18n';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-background text-text font-sans antialiased">
        <header className="p-4 bg-primary text-white">
          <div className="container mx-auto">
            <h1 className="text-xl font-bold">Matters</h1>
          </div>
        </header>
        <main className="container mx-auto p-4">{children}</main>
        <footer className="p-4 text-center text-sm text-gray-500">
          {t('common.loading').replace('Loading...', '© Matters')}
        </footer>
      </body>
    </html>
  );
}
