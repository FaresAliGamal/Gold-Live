import { MetalPrice, MetalPriceResponse } from '../types';
import { parsePriceString } from '../utils/priceConverter';

// Use a CORS proxy to bypass browser restrictions on fetching from another domain.
const SCRAPE_URL = 'https://corsproxy.io/?https://goldpricenow.live/';

// This map uses the Arabic text from the website as the key.
const nameToDetailsMap: { [key: string]: { id: string; name: string, karat: string } } = {
    'ذهب عيار 24': { id: '24k', name: 'ذهب عيار 24', karat: 'عيار 24' },
    'ذهب عيار 22': { id: '22k', name: 'ذهب عيار 22', karat: 'عيار 22' },
    'ذهب عيار 21': { id: '21k', name: 'ذهب عيار 21', karat: 'عيار 21' },
    'ذهب عيار 18': { id: '18k', name: 'ذهب عيار 18', karat: 'عيار 18' },
    'أونصة الذهب': { id: 'ounce', name: 'أونصة الذهب', karat: 'الأونصة' },
    'الجنيه الذهب': { id: 'pound', name: 'جنيه الذهب', karat: 'الجنيه' },
    'كيلو الذهب': { id: 'kilo', name: 'كيلو الذهب', karat: 'الكيلو' },
    'أونصة الفضة': { id: 'silver-ounce', name: 'أونصة الفضة', karat: 'الفضة' },
};

export const fetchGoldPrices = async (): Promise<MetalPriceResponse> => {
    try {
        const response = await fetch(SCRAPE_URL);
        if (!response.ok) {
            throw new Error('فشل الاتصال بمصدر أسعار الذهب. قد تكون هناك مشكلة في الشبكة أو الخدمة الوسيطة.');
        }

        const htmlText = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');

        const newPrices: MetalPrice[] = [];
        
        const anchorElement = Array.from(doc.querySelectorAll('th, td')).find(el => el.textContent?.trim().includes('ذهب عيار 24'));

        if (!anchorElement) {
             throw new Error('لم يتم العثور على محتوى جدول الذهب المتوقع. قد يكون هناك تغيير كبير في هيكل الموقع.');
        }

        const pricesTable = anchorElement.closest('table');
        
        if (!pricesTable) {
            throw new Error('لم يتم العثور على جدول أسعار الذهب. قد يكون هناك تغيير في هيكل الموقع.');
        }

        const rows = pricesTable.querySelectorAll('tr');

        rows.forEach(row => {
            const cells = row.querySelectorAll('th, td');
            if (cells.length >= 2) {
                const name = cells[0].textContent?.trim();
                const priceText = cells[1].textContent?.trim(); // "Buy" price

                if (name && nameToDetailsMap[name]) {
                    const price = parsePriceString(priceText);
                    const details = nameToDetailsMap[name];
                    if (price > 0) {
                        newPrices.push({
                            ...details,
                            price,
                        });
                    }
                }
            }
        });
        
        if (newPrices.length === 0) {
            throw new Error('لم يتم العثور على أسعار الذهب في المصدر. قد يكون هناك تغيير في هيكل الموقع.');
        }

        const updateTimeElement = doc.querySelector('.prices-head p');
        let lastUpdated = 'غير متوفر';
        if (updateTimeElement && updateTimeElement.textContent) {
            lastUpdated = updateTimeElement.textContent.trim();
        } else {
             const fallbackElement = Array.from(doc.querySelectorAll('p')).find(p => p.textContent?.includes('آخر تحديث للأسعار'));
             if (fallbackElement && fallbackElement.textContent) {
                 lastUpdated = fallbackElement.textContent.trim();
             }
        }
        
        const orderedPrices = Object.keys(nameToDetailsMap)
            .map(name => newPrices.find(p => p.name === name))
            .filter((p): p is MetalPrice => p !== undefined);

        return { prices: orderedPrices, lastUpdated };

    } catch (error) {
        console.error("Error fetching live prices:", error);
        if (error instanceof Error) {
            if (error.message.toLowerCase().includes('failed to fetch')) {
                throw new Error('فشل في جلب أسعار الذهب. يرجى التحقق من اتصالك بالشبكة.');
            }
            throw new Error(error.message);
        }
        throw new Error('حدث خطأ غير معروف أثناء تحديث أسعار الذهب.');
    }
};