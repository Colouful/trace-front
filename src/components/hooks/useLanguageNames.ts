import { useEffect, useState } from 'react';
import { httpGet } from '@/lib/fetch';
import enUS from '@/assets/intl/language/en-US.json';

const languageNames = {
  'en-US': enUS,
};

export function useLanguageNames(locale) {
  const [list, setList] = useState(languageNames[locale] || enUS);

  async function loadData(locale) {
    const { data } = await httpGet(`${import.meta.env.VITE_BASE_PATH || ''}/intl/language/${locale}.json`);

    if (data) {
      languageNames[locale] = data;
      setList(languageNames[locale]);
    } else {
      setList(enUS);
    }
  }

  useEffect(() => {
    if (!languageNames[locale]) {
      loadData(locale);
    } else {
      setList(languageNames[locale]);
    }
  }, [locale]);

  return { languageNames: list };
}
