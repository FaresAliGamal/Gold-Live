export interface MetalPrice {
    id: string;
    karat: string;
    name: string;
    price: number; // This will always be in the base currency (EGP)
}

export interface MetalPriceResponse {
    prices: MetalPrice[];
    lastUpdated: string;
}

export interface Currency {
    code: string;
    name: string;
    symbol: string;
    locale: string;
}

export type ExchangeRates = {
    [key: string]: number;
};

export interface PriceHistoryPoint {
    date: string; // YYYY-MM-DD
    price: number; // In base currency (EGP for metals/currencies, USD for stocks)
}

export interface LiveExchangeRate {
    id: string;
    name: string;
    flagUrl: string;
    price: number;
}

export interface LiveExchangeRateResponse {
    rates: LiveExchangeRate[];
    lastUpdated: string;
}

export interface StockPrice {
    id: string;
    name: string;
    ticker: string;
    price: number; // Price in USD
    logoUrl: string;
}

export interface StockPriceResponse {
    prices: StockPrice[];
    lastUpdated: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
    imageUrl?: string; // For user-uploaded images
    sources?: { uri: string; title: string }[]; // For model's search results
}

// Type for a part of a multi-part request
export interface Part {
  inlineData: {
    mimeType: string;
    data: string;
  };
}

// A generic type covering all items that have a price and can be notified
export type PriceItem = (MetalPrice | LiveExchangeRate | StockPrice) & { type: 'gold' | 'silver' | 'currency' | 'stock' };

export interface NewsArticle {
    title: string;
    link: string;
    snippet: string;
    source: string;
}

// --- Caching Interfaces ---

export interface PriceCache {
    goldPrices: MetalPrice[];
    silverPrices: MetalPrice[];
    liveExchangeRates: LiveExchangeRate[];
    stockPrices: StockPrice[];
    goldLastUpdated: string;
    silverLastUpdated: string;
    currencyRatesLastUpdated: string;
    stockLastUpdated: string;
    timestamp: string;
}

export interface NewsCache {
    articles: NewsArticle[];
    timestamp: string;
}
