import { createContext, useContext, useEffect, useState } from 'react';
import translations from './translations';

const LangContext = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('mh_lang') || 'gu');

  useEffect(() => {
    localStorage.setItem('mh_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key) => translations[lang][key] ?? translations.en[key] ?? key;
  // pick between an English and Gujarati value of a data field (e.g. package name)
  const tx = (en, gu) => (lang === 'gu' && gu ? gu : en);
  const toggle = () => setLang((l) => (l === 'gu' ? 'en' : 'gu'));

  return <LangContext.Provider value={{ lang, setLang, toggle, t, tx }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
