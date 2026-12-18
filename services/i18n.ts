import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";

import tr from "@/locales/tr.json";
import en from "@/locales/en.json";
import de from "@/locales/de.json";
import fr from "@/locales/fr.json";
import es from "@/locales/es.json";
import type { AppLanguage } from "@/types";

export const resources = {
  tr: { translation: tr },
  en: { translation: en },
  de: { translation: de },
  fr: { translation: fr },
  es: { translation: es },
};

export const SUPPORTED_LANGUAGES: AppLanguage[] = ["tr", "en", "de", "fr", "es"];

export function resolveDeviceLanguage(): AppLanguage {
  const deviceLocales = Localization.getLocales();
  const deviceLangCode = deviceLocales[0]?.languageCode;
  if (deviceLangCode && SUPPORTED_LANGUAGES.includes(deviceLangCode as AppLanguage)) {
    return deviceLangCode as AppLanguage;
  }
  return "en";
}

let initialized = false;

/**
 * Initializes i18next once. Safe to call multiple times.
 * `preferredLanguage` overrides device locale when the user has
 * previously chosen a language manually (persisted in settings).
 */
export function initI18n(preferredLanguage?: AppLanguage) {
  if (initialized) return i18n;
  initialized = true;

  i18n.use(initReactI18next).init({
    resources,
    lng: preferredLanguage ?? resolveDeviceLanguage(),
    fallbackLng: "en",
    interpolation: { escapeValue: false },
    compatibilityJSON: "v3",
  });

  return i18n;
}

export function changeLanguage(lang: AppLanguage) {
  return i18n.changeLanguage(lang);
}

export default i18n;
