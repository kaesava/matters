import { CreateOrganization, UserButton } from '@clerk/nextjs';
import { t } from '@matters/i18n';

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 relative">
      <div className="absolute top-6 right-6">
        <UserButton />
      </div>

      <div className="max-w-md w-full bg-white rounded-xl shadow-sm p-8 text-center mb-8 border border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">{t('onboarding.welcome')}</h1>
        <p className="text-slate-500 leading-relaxed">{t('onboarding.description')}</p>
      </div>

      <CreateOrganization afterCreateOrganizationUrl="/dashboard" skipInvitationScreen={false} />
    </div>
  );
}
