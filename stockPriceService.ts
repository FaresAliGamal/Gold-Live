import { StockPrice, StockPriceResponse } from '../types';

const CORS_PROXY = 'https://corsproxy.io/?';

const stockConfigs = [
    { ticker: 'AAPL:NASDAQ', name: 'Apple Inc.', id: 'stock-aapl', logoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSZOV_1qts84oxE2Ux6BUibAVKIc_chKaJYog&s' },
    { ticker: 'MSFT:NASDAQ', name: 'Microsoft Corporation', id: 'stock-msft', logoUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSrttmfJ-kf8E3xfIrj-GynemR9jdV4qiHEA&s' },
    { ticker: 'GOOGL:NASDAQ', name: 'Alphabet Inc. (Google)', id: 'stock-googl', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg' },
    { ticker: 'AMZN:NASDAQ', name: 'Amazon.com Inc.', id: 'stock-amzn', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg' },
    { ticker: 'META:NASDAQ', name: 'Meta Platforms Inc.', id: 'stock-meta', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Meta-Logo.png' },
    { ticker: 'NVDA:NASDAQ', name: 'NVIDIA Corporation', id: 'stock-nvda', logoUrl: 'https://logomakerr.ai/blog/wp-content/uploads/2024/03/image-20.png' },
    { ticker: 'TSLA:NASDAQ', name: 'Tesla Inc.', id: 'stock-tsla', logoUrl: 'https://w7.pngwing.com/pngs/883/96/png-transparent-tesla-motors-tesla-model-3-tesla-model-s-tesla-roadster-tesla-angle-text-trademark-thumbnail.png' },
    { ticker: 'BRK.B:NYSE', name: 'Berkshire Hathaway Inc.', id: 'stock-brk-b', logoUrl: 'https://s3-symbol-logo.tradingview.com/berkshire-hathaway--600.png' },
    { ticker: 'V:NYSE', name: 'Visa Inc.', id: 'stock-v', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg' },
    { ticker: 'JNJ:NYSE', name: 'Johnson & Johnson', id: 'stock-jnj', logoUrl: 'https://jnj-content-lab2.brightspotcdn.com/dims4/default/9849760/2147483647/strip/true/crop/499x374+0+63/resize/1005x753!/quality/90/?url=https%3A%2F%2Fjnj-production-jnj.s3.us-east-1.amazonaws.com%2Fbrightspot%2F9a%2F76%2Fbd7b1a4c104486eb82033ce4df92%2Flogo-130-x-130-1.png' },
    { ticker: 'NKE:NYSE', name: 'Nike Inc.', id: 'stock-nke', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/a/a6/Logo_NIKE.svg' },
    { ticker: 'ADS:ETR', name: 'Adidas AG', id: 'stock-ads', logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/2/20/Adidas_Logo.svg' },
];

const fetchAndParseStock = async (config: typeof stockConfigs[0]): Promise<StockPrice & { lastUpdated: string }> => {
    const url = `https://www.google.com/finance/quote/${config.ticker}`;
    const response = await fetch(`${CORS_PROXY}${url}`);
    if (!response.ok) {
        throw new Error(`Failed to fetch ${config.ticker} data`);
    }

    const htmlText = await response.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlText, 'text/html');

    const priceElement = doc.querySelector('div[data-last-price]');
    const priceStr = priceElement?.getAttribute('data-last-price');
    if (!priceStr) {
        throw new Error(`Could not find price for ${config.ticker}`);
    }
    const price = parseFloat(priceStr);

    const timeUpdateElement = doc.querySelector('.P6K39c');
    let lastUpdated = 'غير متوفر';
    if (timeUpdateElement?.textContent) {
        lastUpdated = timeUpdateElement.textContent.trim().replace(/^Updated\s*/, 'آخر تحديث: ');
    }
    
    return {
        id: config.id,
        name: config.name,
        ticker: config.ticker.split(':')[0], // Show only the symbol (e.g., AAPL)
        price,
        logoUrl: config.logoUrl, // Use the high-quality URL from config
        lastUpdated,
    };
};


export const fetchStockPrices = async (): Promise<StockPriceResponse> => {
    try {
        const promises = stockConfigs.map(config => fetchAndParseStock(config));
        const results = await Promise.allSettled(promises);

        const prices: StockPrice[] = [];
        const updateTimes: string[] = [];

        results.forEach((result, index) => {
            if (result.status === 'fulfilled') {
                const { lastUpdated, ...priceData } = result.value;
                prices.push(priceData);
                if (lastUpdated !== 'غير متوفر') {
                    updateTimes.push(lastUpdated);
                }
            } else {
                console.error(`Error fetching stock ${stockConfigs[index].ticker}:`, result.reason);
            }
        });

        if (prices.length === 0) {
             throw new Error('فشل جلب جميع أسعار الأسهم.');
        }

        const orderedPrices = stockConfigs
            .map(config => prices.find(p => p.id === config.id))
            .filter((p): p is StockPrice => p !== undefined);

        return { 
            prices: orderedPrices, 
            lastUpdated: updateTimes[0] || 'غير متوفر'
        };

    } catch (error) {
        console.error("Error fetching stock prices:", error);
        if (error instanceof Error) {
             if (error.message.toLowerCase().includes('failed to fetch')) {
                throw new Error('فشل في جلب أسعار الأسهم. يرجى التحقق من اتصالك بالشبكة.');
            }
            throw new Error(error.message);
        }
        throw new Error('حدث خطأ غير معروف أثناء تحديث أسعار الأسهم.');
    }
};