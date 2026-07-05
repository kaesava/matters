import React from 'react';
import {
  Platform,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { t } from '@matters/i18n';
import { useOAuth, useSignIn, useSignUp } from '@clerk/clerk-expo';
import * as WebBrowser from 'expo-web-browser';
import { logger } from '@matters/core';
import { tokens } from '@matters/ui';

// Required by Expo to securely close the web browser after OAuth
WebBrowser.maybeCompleteAuthSession();

const useWarmUpBrowser = () => {
  React.useEffect(() => {
    if (Platform.OS !== 'web') {
      void WebBrowser.warmUpAsync();
      return () => {
        void WebBrowser.coolDownAsync();
      };
    }
  }, []);
};

const createWebOAuth = async (
  signIn: any,
  strategy: 'oauth_google' | 'oauth_apple',
  redirectUrl: string
) => {
  await signIn.create({ strategy, redirectUrl });
  const externalVerificationRedirectURL =
    signIn.firstFactorVerification?.externalVerificationRedirectURL;
  if (!externalVerificationRedirectURL) {
    throw new Error(t('mobile.debug.missingExternalRedirect'));
  }
  window.location.href = externalVerificationRedirectURL.toString();
};

export function SignInScreen(): React.JSX.Element {
  useWarmUpBrowser();

  const { startOAuthFlow: startGoogleFlow } = useOAuth({ strategy: 'oauth_google' });
  const { startOAuthFlow: startAppleFlow } = useOAuth({ strategy: 'oauth_apple' });
  const { signIn, setActive, isLoaded: isSignInLoaded } = useSignIn();
  const { isLoaded: isSignUpLoaded } = useSignUp();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isEmailLoading, setIsEmailLoading] = React.useState(false);
  const [emailError, setEmailError] = React.useState('');
  const [fieldErrors, setFieldErrors] = React.useState<{ email?: string; password?: string }>({});

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const MIN_PASSWORD_LENGTH = 8;

  const validate = (): boolean => {
    const errors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      errors.email = t('mobile.signIn.validationEmailRequired');
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = t('mobile.signIn.validationEmailInvalid');
    }

    if (!password) {
      errors.password = t('mobile.signIn.validationPasswordRequired');
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = t('mobile.signIn.validationPasswordMinLength');
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleEmailChange = React.useCallback(
    (value: string) => {
      setEmail(value);
      if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
      if (emailError) setEmailError('');
    },
    [fieldErrors.email, emailError]
  );

  const handlePasswordChange = React.useCallback(
    (value: string) => {
      setPassword(value);
      if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
      if (emailError) setEmailError('');
    },
    [fieldErrors.password, emailError]
  );

  const onSignInWithEmail = React.useCallback(async () => {
    if (!isSignInLoaded || !signIn) return;
    if (!validate()) return;

    setEmailError('');
    setIsEmailLoading(true);

    try {
      const result = await signIn.create({
        identifier: email.trim(),
        password,
      });

      if (result.status === 'complete' && setActive) {
        await setActive({ session: result.createdSessionId });
      }
    } catch (err: any) {
      const message =
        err?.errors?.[0]?.longMessage || err?.message || t('mobile.debug.unknownError');
      setEmailError(message);
      logger.error(`[SignIn] Email sign in error: ${message}`);
    } finally {
      setIsEmailLoading(false);
    }
  }, [isSignInLoaded, signIn, setActive, email, password]);

  const runWebOAuth = React.useCallback(
    async (strategy: 'oauth_google' | 'oauth_apple', attemptKey: string) => {
      const redirectUrl = `${window.location.origin}/dashboard`;
      logger.info(`[SignIn] OAuth Redirect: ${redirectUrl}`);
      logger.info(`[SignIn] Attempt: ${attemptKey}`);

      if (!isSignInLoaded || !isSignUpLoaded || !signIn) {
        throw new Error(t('mobile.debug.clerkSignInNotReady'));
      }

      await createWebOAuth(signIn, strategy, redirectUrl);
    },
    [isSignInLoaded, isSignUpLoaded, signIn]
  );

  const onSignInWithGoogle = React.useCallback(async () => {
    try {
      if (Platform.OS === 'web') {
        await runWebOAuth('oauth_google', 'mobile.debug.attemptGoogle');
        return;
      }

      const redirectUrl = 'matters://oauth-native-callback';
      logger.info(`[SignIn] OAuth Redirect: ${redirectUrl}`);
      logger.info('[SignIn] Attempting Google OAuth');
      const { createdSessionId, setActive: setOAuthActive } = await startGoogleFlow({
        redirectUrl,
      });
      if (createdSessionId && setOAuthActive) {
        setOAuthActive({ session: createdSessionId });
      }
    } catch (err) {
      logger.error('[SignIn] Google OAuth Error: ', err);
    }
  }, [runWebOAuth, startGoogleFlow]);

  const onSignInWithApple = React.useCallback(async () => {
    try {
      if (Platform.OS === 'web') {
        await runWebOAuth('oauth_apple', 'mobile.debug.attemptApple');
        return;
      }

      const redirectUrl = 'matters://oauth-native-callback';
      logger.info(`[SignIn] OAuth Redirect: ${redirectUrl}`);
      logger.info('[SignIn] Attempting Apple OAuth');
      const { createdSessionId, setActive: setOAuthActive } = await startAppleFlow({
        redirectUrl,
      });
      if (createdSessionId && setOAuthActive) {
        setOAuthActive({ session: createdSessionId });
      }
    } catch (err) {
      logger.error('[SignIn] Apple OAuth Error: ', err);
    }
  }, [runWebOAuth, startAppleFlow]);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>{t('mobile.signIn.title')}</Text>
        <Text style={styles.subtitle}>{t('mobile.signIn.subtitle')}</Text>

        {/* Email / Password form */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>{t('mobile.signIn.emailLabel')}</Text>
          <TextInput
            style={[styles.input, fieldErrors.email && styles.inputError]}
            placeholder={t('mobile.signIn.emailPlaceholder')}
            placeholderTextColor="#94a3b8"
            value={email}
            onChangeText={handleEmailChange}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
          />
          {fieldErrors.email ? (
            <Text style={styles.fieldErrorText}>{fieldErrors.email}</Text>
          ) : null}
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>{t('mobile.signIn.passwordLabel')}</Text>
          <TextInput
            style={[styles.input, fieldErrors.password && styles.inputError]}
            placeholder={t('mobile.signIn.passwordPlaceholder')}
            placeholderTextColor="#94a3b8"
            value={password}
            onChangeText={handlePasswordChange}
            secureTextEntry
            textContentType="password"
          />
          {fieldErrors.password ? (
            <Text style={styles.fieldErrorText}>{fieldErrors.password}</Text>
          ) : null}
        </View>

        {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

        <TouchableOpacity
          style={[styles.button, styles.emailButton, isEmailLoading && styles.buttonDisabled]}
          onPress={onSignInWithEmail}
          disabled={isEmailLoading}
        >
          {isEmailLoading ? (
            <ActivityIndicator color="#ffffff" size="small" />
          ) : (
            <Text style={styles.buttonText}>{t('mobile.signIn.submit')}</Text>
          )}
        </TouchableOpacity>

        {/* Separator */}
        <View style={styles.separator}>
          <View style={styles.separatorLine} />
          <Text style={styles.separatorText}>{t('mobile.signIn.or')}</Text>
          <View style={styles.separatorLine} />
        </View>

        {/* OAuth buttons */}
        <TouchableOpacity style={[styles.button, styles.oauthButton]} onPress={onSignInWithGoogle}>
          <Text style={styles.buttonText}>{t('mobile.signIn.google')}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.appleButton]} onPress={onSignInWithApple}>
          <Text style={[styles.buttonText, styles.appleButtonText]}>
            {t('mobile.signIn.apple')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: tokens.spacing.large,
    backgroundColor: tokens.colors.background,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: tokens.spacing.small,
    color: tokens.colors.text,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: tokens.spacing.large,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: tokens.colors.text,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: tokens.colors.text,
  },
  inputError: {
    borderColor: '#dc2626',
  },
  fieldErrorText: {
    color: '#dc2626',
    fontSize: 13,
    marginTop: 4,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    marginBottom: 12,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  emailButton: {
    backgroundColor: tokens.colors.primary,
  },
  oauthButton: {
    backgroundColor: '#4F46E5',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  appleButton: {
    backgroundColor: tokens.colors.text,
  },
  appleButtonText: {
    color: '#ffffff',
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e2e8f0',
  },
  separatorText: {
    marginHorizontal: 12,
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
  },
});
