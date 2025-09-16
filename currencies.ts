import { Currency } from './types';

export const supportedCurrencies: Currency[] = [
    { code: 'EGP', name: 'الجنيه المصري', symbol: 'ج.م', locale: 'ar-EG' },
    { code: 'USD', name: 'الدولار الأمريكي', symbol: '$', locale: 'en-US' },
    { code: 'EUR', name: 'اليورو', symbol: '€', locale: 'de-DE' },
    { code: 'GBP', name: 'الجنيه الإسترليني', symbol: '£', locale: 'en-GB' },
    { code: 'SAR', name: 'الريال السعودي', symbol: 'ر.س', locale: 'ar-SA' },
    { code: 'AED', name: 'الدرهم الإماراتي', symbol: 'د.إ', locale: 'ar-AE' },
    { code: 'JPY', name: 'الين الياباني', symbol: '¥', locale: 'ja-JP' },
    { code: 'CNY', name: 'اليوان الصيني', symbol: '¥', locale: 'zh-CN' },
    { code: 'CAD', name: 'الدولار الكندي', symbol: 'C$', locale: 'en-CA' },
    { code: 'AUD', name: 'الدولار الأسترالي', symbol: 'A$', locale: 'en-AU' },
    { code: 'TRY', name: 'الليرة التركية', symbol: '₺', locale: 'tr-TR' },
    { code: 'CHF', name: 'الفرنك السويسري', symbol: 'Fr', locale: 'de-CH' },
];
