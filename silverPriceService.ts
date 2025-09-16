import { MetalPrice, MetalPriceResponse } from '../types';
import { parsePriceString } from '../utils/priceConverter';

const SCRAPE_URL = 'https://corsproxy.io/?https://ar.goldyza.com/silver-price/eg/';

const parseNameAndKarat = (rawName: string): { name: string, karat: string } => {
    // Handles names like "فضة نقية 999" -> name: "فضة نقية", karat: "999"
    const parts = rawName.trim().split(' ');
    const karat = parts.pop() || ''; // Takes the last part as karat
    const name = parts.join(' ');
    return { name, karat };
};

export const fetchSilverPrices = async (): Promise<MetalPriceResponse> => {
    try {
        const response = await fetch(SCRAPE_URL);
        if (!response.ok) {
            throw new Error('فشل الاتصال بمصدر أسعار الفضة.');
        }

        const htmlText = await response.text();
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlText, 'text/html');

        // New, highly resilient selector logic.
        // Instead of looking for a fragile header, find the first table that
        // contains expected content, which is far more stable.
        const pricesTable = Array.from(doc.querySelectorAll('table')).find(table => 
            table.textContent?.includes('فضة نقية') || table.textContent?.includes('فضة استرليني')
        );

        if (!pricesTable) {
            throw new Error('لم يتم العثور على جدول أسعار الفضة. قد يكون هيكل الموقع قد تغير.');
        }


        const newPrices: MetalPrice[] = [];
        const rows = pricesTable.querySelectorAll('tbody tr');

        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            if (cells.length >= 2) {
                const rawName = cells[0].textContent?.trim();
                const priceText = cells[1].textContent?.trim(); // Price per gram

                if (rawName) {
                    const price = parsePriceString(priceText);
                    const { name, karat } = parseNameAndKarat(rawName);
                    if (price > 0 && name && karat) {
                        newPrices.push({
                            id: `silver-${karat}`,
                            name,
                            karat,
                            price,
                        });
                    }
                }
            }
        });

        if (newPrices.length === 0) {
            throw new Error('لم يتم العثور على أسعار للفضة في المصدر.');
        }
        
        // Find the update time more robustly using a regex to extract the specific line
        const timeUpdateElement = Array.from(doc.querySelectorAll('p, div, span')).find(el => el.textContent?.includes('آخر تحديث'));
        let lastUpdated = 'غير متوفر';
        if (timeUpdateElement && timeUpdateElement.textContent) {
            const match = timeUpdateElement.textContent.match(/آخر تحديث:.*?بتوقيت القاهرة/);
            if (match && match[0]) {
                 lastUpdated = match[0].trim();
            }
        }

        return { prices: newPrices, lastUpdated };

    } catch (error) {
        console.error("Error fetching silver prices:", error);
        if (error instanceof Error) {
            if (error.message.toLowerCase().includes('failed to fetch')) {
                throw new Error('فشل في جلب أسعار الفضة. يرجى التحقق من اتصالك بالشبكة.');
            }
            throw new Error(error.message);
        }
        throw new Error('حدث خطأ غير معروف أثناء تحديث أسعار الفضة.');
    }
};