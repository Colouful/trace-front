import {
  enUS,
  zhCN,
} from 'date-fns/locale';

export const languages = {
  'zh-CN': { label: '中文', dateLocale: zhCN },
  'en-US': { label: 'English', dateLocale: enUS },
};

export function getDateLocale(locale: string) {
  return languages[locale]?.dateLocale || enUS;
}

export function getTextDirection(locale: string) {
  return languages[locale]?.dir || 'ltr';
}
