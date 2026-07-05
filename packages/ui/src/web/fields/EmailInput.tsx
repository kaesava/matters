import React from 'react';
import { Input, InputProps } from '../Input';
import { t } from '@matters/i18n';

export type EmailInputProps = Omit<InputProps, 'type'>;

export const EmailInput = React.forwardRef<HTMLInputElement, EmailInputProps>(
  ({ label = t('dashboard.emailLabel'), ...props }, ref) => {
    return (
      <Input
        ref={ref}
        type="email"
        label={label}
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        placeholder={t('dashboard.emailPlaceholder')}
        {...props}
      />
    );
  }
);

EmailInput.displayName = 'EmailInput';
