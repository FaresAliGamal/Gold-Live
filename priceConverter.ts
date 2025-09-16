import { Currency, ExchangeRates, MetalPrice, LiveExchangeRate, StockPrice, PriceCache, NewsCache, NewsArticle } from "../types";
import { openDB, DBSchema, IDBPDatabase } from 'idb';

/**
 * Converts a price from EGP to the selected currency.
 * @param priceInEGP The base price in EGP.
 * @param currency The target currency object.
 * @param rates The exchange rates object.
 * @returns The converted price.
 */
export const convertPrice = (priceInEGP: number, currency: Currency, rates: ExchangeRates): number => {
    const rate = rates[currency.code];
    if (rate === undefined) {
        // Fallback to EGP if rate is not available
        return priceInEGP;
    }
    return priceInEGP * rate;
};

/**
 * Formats a price number into a currency string.
 * @param price The price to format.
 * @param currency The currency object containing locale and code.
 * @returns A formatted currency string (e.g., "$1,234.56").
 */
export const formatPrice = (price: number, currency: Currency): string => {
    return price.toLocaleString(currency.locale, {
        style: 'currency',
        currency: currency.code,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
};

/**
 * Parses a price string (e.g., "$1,234.56 EGP") into a number.
 * This is now more robust and handles leading/trailing text and symbols.
 * @param priceStr The string to parse.
 * @returns A number.
 */
export const parsePriceString = (priceStr: string | null | undefined): number => {
    if (!priceStr) return 0;
    // Remove thousands separators
    const withoutCommas = priceStr.replace(/,/g, '');
    // Find the first valid number (integer or float) in the string
    const match = withoutCommas.match(/(\d+\.?\d*)/);
    if (match && match[0]) {
        return parseFloat(match[0]);
    }
    return 0;
};

/**
 * Converts a stock price from its base currency (USD) to the user's selected target currency.
 * This involves a two-step conversion: USD -> EGP -> Target Currency.
 * @param priceInUSD The base price of the stock in US Dollars.
 * @param targetCurrency The currency to convert the price to.
 * @param exchangeRates An object containing rates for converting from EGP to other currencies.
 * @param liveRates An array of live currency rates, used to find the USD to EGP rate.
 * @returns The converted price in the target currency, or null if conversion is not possible.
 */
export const convertStockPrice = (
    priceInUSD: number,
    targetCurrency: Currency,
    exchangeRates: ExchangeRates | null,
    liveRates: LiveExchangeRate[]
): number | null => {
    if (!exchangeRates) {
        return null;
    }

    // If the target currency is already USD, no conversion is needed.
    if (targetCurrency.code === 'USD') {
        return priceInUSD;
    }

    // Find the direct conversion rate from USD to EGP from the live rates.
    const usdToEgpRate = liveRates.find(r => r.id === 'currency-USD')?.price;

    // If the USD to EGP rate is not available, we cannot proceed with the conversion.
    if (!usdToEgpRate) {
        return null;
    }

    // Step 1: Convert the stock price from USD to EGP.
    const priceInEGP = priceInUSD * usdToEgpRate;

    // Step 2: Use the generic EGP-based converter to get the final price.
    return convertPrice(priceInEGP, targetCurrency, exchangeRates);
};


const arabicNumerals = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const persianNumerals = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const latinNumerals = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Converts Arabic and Persian numerals in a string to Latin numerals for calculations.
 * @param str The string to convert, which may contain Arabic, Persian, or Latin numerals.
 * @returns A string with only Latin numerals.
 */
export const convertArabicToLatinNumerals = (str: string): string => {
    if (!str) return '';
    let result = str;
    for (let i = 0; i < 10; i++) {
        // Replace Arabic numerals
        result = result.replace(new RegExp(arabicNumerals[i], 'g'), latinNumerals[i]);
        // Replace Persian numerals
        result = result.replace(new RegExp(persianNumerals[i], 'g'), latinNumerals[i]);
    }
    return result;
};

// --- START: IndexedDB Caching ---

// Define the database schema using the idb library's DBSchema.
interface GoldLiveDB extends DBSchema {
  priceCache: {
    key: string;
    value: PriceCache;
  };
  newsCache: {
    key: string;
    value: NewsCache;
  }
}

const DB_NAME = 'GoldLiveDB';
const DB_VERSION = 2; // Incremented DB version
const STORE_NAME = 'priceCache';
const CACHE_KEY = 'latestPrices';
const NEWS_STORE_NAME = 'newsCache';
const NEWS_CACHE_KEY = 'latestNews';

let dbPromise: Promise<IDBPDatabase<GoldLiveDB>>;

const initDB = (): Promise<IDBPDatabase<GoldLiveDB>> => {
  if (!dbPromise) {
    dbPromise = openDB<GoldLiveDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME);
            }
        }
        if (oldVersion < 2) {
          if (!db.objectStoreNames.contains(NEWS_STORE_NAME)) {
            db.createObjectStore(NEWS_STORE_NAME);
          }
        }
      },
    });
  }
  return dbPromise;
};

/**
 * Retrieves the cached price data from IndexedDB.
 */
export const getCachedPrices = async (): Promise<PriceCache | null> => {
  try {
    const db = await initDB();
    const data = await db.get(STORE_NAME, CACHE_KEY);
    return data || null;
  } catch (error) {
    console.error('Failed to get cached prices from IndexedDB:', error);
    return null;
  }
};

/**
 * Stores the price data in IndexedDB.
 */
export const setCachedPrices = async (data: Omit<PriceCache, 'timestamp'>): Promise<void> => {
  try {
    const db = await initDB();
    const dataWithTimestamp: PriceCache = {
        ...data,
        timestamp: new Date().toISOString()
    };
    await db.put(STORE_NAME, dataWithTimestamp, CACHE_KEY);
  } catch (error) {
    console.error('Failed to set cached prices in IndexedDB:', error);
  }
};


/**
 * Retrieves the cached news articles from IndexedDB.
 */
export const getCachedNews = async (): Promise<NewsCache | null> => {
  try {
    const db = await initDB();
    const data = await db.get(NEWS_STORE_NAME, NEWS_CACHE_KEY);
    return data || null;
  } catch (error) {
    console.error('Failed to get cached news from IndexedDB:', error);
    return null;
  }
};

/**
 * Stores the news articles in IndexedDB.
 */
export const setCachedNews = async (articles: NewsArticle[]): Promise<void> => {
  try {
    const db = await initDB();
    const dataWithTimestamp: NewsCache = {
        articles,
        timestamp: new Date().toISOString()
    };
    await db.put(NEWS_STORE_NAME, dataWithTimestamp, NEWS_CACHE_KEY);
  } catch (error) {
    console.error('Failed to set cached news in IndexedDB:', error);
  }
};

// --- END: IndexedDB Caching ---
