/**
 * i18n：动态收集 locales/*.json —— 用户放入新 JSON（带 _meta）即出现在语言列表。
 * 缺失 key 回退英文。
 */
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const modules = import.meta.glob<Record<string, unknown>>("./locales/*.json", {
  eager: true,
});

export interface LanguageInfo {
  code: string;
  name: string;
}

export const availableLanguages: LanguageInfo[] = [];
const resources: Record<string, { translation: Record<string, unknown> }> = {};

for (const path in modules) {
  const data = (modules[path] as { default?: Record<string, unknown> }).default ?? modules[path];
  const meta = data["_meta"] as { code?: string; name?: string } | undefined;
  const code = meta?.code ?? path.replace(/^.*\/(.+)\.json$/, "$1");
  resources[code] = { translation: data };
  availableLanguages.push({ code, name: meta?.name ?? code });
}

i18n.use(initReactI18next).init({
  resources,
  lng: "zh-CN",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  returnEmptyString: false,
});

export default i18n;
