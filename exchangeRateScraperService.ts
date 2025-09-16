import { LiveExchangeRate, LiveExchangeRateResponse } from '../types';

const CORS_PROXY = 'https://corsproxy.io/?';

// Configuration for each currency with its dedicated URL
const currencyConfigs = [
    { code: 'USD', name: 'الدولار الأمريكي', flag: 'us', url: 'https://www.google.com/finance/quote/USD-EGP' },
    { code: 'EUR', name: 'اليورو', flag: 'eu', url: 'https://www.google.com/finance/quote/EUR-EGP' },
    { code: 'SAR', name: 'الريال السعودي', flag: 'sa', url: 'https://www.google.com/finance/quote/SAR-EGP' },
    { code: 'AED', name: 'الدرهم الإماراتي', flag: 'ae', url: 'https://www.google.com/finance/quote/AED-EGP' },
    { code: 'GBP', name: 'الجنيه الإسترليني', flag: 'gb', url: 'https://www.google.com/finance/quote/GBP-EGP' },
    { code: 'KWD', name: 'الدينار الكويتي', flag: 'kw', url: 'https://www.google.com/finance/quote/KWD-EGP' },
    { code: 'JOD', name: 'الدينار الأردني', flag: 'jo', url: 'https://www.google.com/finance/quote/JOD-EGP' },
    { code: 'QAR', name: 'الريال القطري', flag: 'qa', url: 'https://www.google.com/finance/quote/QAR-EGP' },
    { code: 'BHD', name: 'الدينار البحريني', flag: 'bh', url: 'https://www.google.com/finance/quote/BHD-EGP' },
    { code: 'JPY', name: 'الين الياباني', flag: 'jp', url: 'https://www.google.com/finance/quote/JPY-EGP' },
    { code: 'CNY', name: 'اليوان الصيني', flag: 'cn', url: 'https://www.google.com/finance/quote/CNY-EGP' },
    { code: 'CAD', name: 'الدولار الكندي', flag: 'ca', url: 'https://www.google.com/finance/quote/CAD-EGP' },
    { code: 'AUD', name: 'الدولار الأسترالي', flag: 'au', url: 'https://www.google.com/finance/quote/AUD-EGP' },
    { code: 'TRY', name: 'الليرة التركية', flag: 'tr', url: 'https://www.google.com/finance/quote/TRY-EGP' },
    { code: 'CHF', name: 'الفرنك السويسري', flag: 'ch', url: 'https://www.google.com/finance/quote/CHF-EGP' },
];

// A single function to fetch and parse data for one currency
const fetchAndParseCurrency = async (config: typeof currencyConfigs[0]): Promise<LiveExchangeRate & { lastUpdated: string }> => {
    const response = await fetch(`${CORS_PROXY}${config.url}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch ${config.code} data`);
    }

    const htmlText = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');

    const priceElement = doc.querySelector('div[data-last-price]');
    const priceStr = priceElement?.getAttribute('data-last-price');
    
    if (!priceStr) {
        throw new Error(`Could not find price for ${config.code}`);
    }
    
    // The price from data-last-price is a clean float string
    const price = parseFloat(priceStr);
    
    if (isNaN(price) || price <= 0) {
        throw new Error(`Invalid price found for ${config.code}: ${priceStr}`);
    }

    const timeUpdateElement = doc.querySelector('.P6K39c');
    let lastUpdated = 'غير متوفر';
    if (timeUpdateElement?.textContent) {
        lastUpdated = timeUpdateElement.textContent.trim().replace(/^Updated\s*/, 'آخر تحديث: ');
    }
    
    return {
        id: `currency-${config.code}`,
        name: config.name,
        flagUrl: `https://flagcdn.com/w40/${config.flag}.png`,
        price: price,
        lastUpdated: lastUpdated
    };
};


export const fetchLiveExchangeRates = async (): Promise<LiveExchangeRateResponse> => {
    try {
        const promises = currencyConfigs.map(config => fetchAndParseCurrency(config));
        const results = await Promise.allSettled(promises);

        const rates: LiveExchangeRate[] = [];
        const updateTimes: string[] = [];

        results.forEach((result, index) => {
            if (result.status === 'fulfilled') {
                const { lastUpdated, ...rate } = result.value;
                rates.push(rate);
                if (lastUpdated !== 'غير متوفر') {
                    updateTimes.push(lastUpdated);
                }
            } else {
                console.error(`Error fetching currency ${currencyConfigs[index].code}:`, result.reason);
            }
        });

        if (rates.length === 0) {
             throw new Error('فشل جلب جميع أسعار العملات. قد يكون هناك تغيير في هيكل الموقع أو مشكلة في الشبكة.');
        }

        // To ensure consistent order, map the results back to the original config order
        const orderedRates = currencyConfigs
            .map(config => rates.find(r => r.id === `currency-${config.code}`))
            .filter((r): r is LiveExchangeRate => r !== undefined);

        return { 
            rates: orderedRates, 
            lastUpdated: updateTimes[0] || 'غير متوفر' // Use the first available update time
        };

    } catch (error) {
        console.error("Error fetching live exchange rates:", error);
        if (error instanceof Error) {
            if (error.message.toLowerCase().includes('failed to fetch')) {
                throw new Error('فشل في جلب أسعار العملات. يرجى التحقق من اتصالك بالشبكة.');
            }
            throw new Error(error.message);
        }
        throw new Error('حدث خطأ غير معروف أثناء تحديث أسعار العملات.');
    }
};