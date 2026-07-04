import i18next from 'i18next';
import en from '../locales/en.json';

i18next.init({
  lng: 'en',
  fallbackLng: 'en',
  resources: {
    en: {
      translation: en,
    },
  },
  interpolation: {
    escapeValue: false, // React already does escaping
  },
});

export const t = i18next.t.bind(i18next);
export default i18next;
