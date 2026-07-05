'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth, UserButton } from '@clerk/nextjs';
import { t } from '@matters/i18n';
import { Sparkles, ArrowRight, Shield, Activity, Users } from 'lucide-react';

export default function LandingPage() {
  const { isSignedIn, isLoaded } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-600 selection:text-white flex flex-col justify-between">
      {/* Header bar */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xl tracking-tight text-slate-900 uppercase">
              {t('common.loading').replace('Loading...', 'Matters')}
            </span>
          </div>
          <div className="flex items-center gap-4">
            {isLoaded && isSignedIn ? (
              <div className="flex items-center gap-4">
                <Link
                  href="/dashboard"
                  className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-indigo-700 hover:shadow-md transition-all active:scale-95 outline-none"
                >
                  {t('landing.goDashboard')}
                </Link>
                <UserButton />
              </div>
            ) : isLoaded ? (
              <React.Fragment>
                <Link
                  href="/sign-in"
                  className="text-slate-600 font-medium text-sm hover:text-slate-900 transition-colors"
                >
                  {t('landing.signIn')}
                </Link>
                <Link
                  href="/sign-up"
                  className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-semibold text-sm hover:bg-indigo-700 hover:shadow-md transition-all active:scale-95 outline-none"
                >
                  {t('landing.signUp')}
                </Link>
              </React.Fragment>
            ) : null}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow flex items-center">
        <div className="max-w-4xl mx-auto px-6 py-20 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 rounded-full text-indigo-700 font-bold text-xs uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            {t('landing.heroBadge')}
          </div>
          <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-tight text-slate-950">
            {t('landing.heroTitle')}
          </h1>
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {t('landing.heroSubtitle')}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            {isLoaded && isSignedIn ? (
              <Link
                href="/dashboard"
                className="bg-indigo-600 text-white px-8 py-4 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:bg-indigo-700 hover:shadow-md transition-all active:scale-95 outline-none"
              >
                {t('landing.goDashboard')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : isLoaded ? (
              <React.Fragment>
                <Link
                  href="/sign-up"
                  className="bg-indigo-600 text-white px-8 py-4 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:bg-indigo-700 hover:shadow-md transition-all active:scale-95 outline-none"
                >
                  {t('landing.ctaPrimary')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/sign-in"
                  className="border border-slate-300 text-slate-700 bg-white px-8 py-4 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:bg-slate-50 transition-all active:scale-95 outline-none shadow-sm"
                >
                  {t('landing.ctaSecondary')}
                </Link>
              </React.Fragment>
            ) : null}
          </div>

          {/* Features Preview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-16 max-w-3xl mx-auto text-left">
            <div className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm space-y-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg w-fit">
                <Shield className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900">{t('landing.feature1Title')}</h3>
              <p className="text-sm text-slate-500">{t('landing.feature1Desc')}</p>
            </div>
            <div className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm space-y-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg w-fit">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900">{t('landing.feature2Title')}</h3>
              <p className="text-sm text-slate-500">{t('landing.feature2Desc')}</p>
            </div>
            <div className="p-6 bg-white border border-slate-200 rounded-xl shadow-sm space-y-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg w-fit">
                <Activity className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900">{t('landing.feature3Title')}</h3>
              <p className="text-sm text-slate-500">{t('landing.feature3Desc')}</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-sm">
          <div>{t('landing.copyright')}</div>
          <div className="flex gap-6">
            <Link href="#" className="hover:text-indigo-600 transition-colors">
              {t('landing.privacy')}
            </Link>
            <Link href="#" className="hover:text-indigo-600 transition-colors">
              {t('landing.terms')}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
