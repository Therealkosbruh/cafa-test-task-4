import enDict from '@/i18n/en/en.json';
import ruDict from '@/i18n/ru/ru.json';

export type Locale = 'ru' | 'en';
export type Dictionary = typeof ruDict;

const DICTIONARIES: Record<Locale, Dictionary> = {
  ru: ruDict,
  en: enDict,
};

export function getDictionary(locale: Locale = 'ru'): Dictionary {
  return DICTIONARIES[locale];
}
