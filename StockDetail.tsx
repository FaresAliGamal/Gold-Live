import React, { useState } from 'react';
import { StockPrice, Currency, ExchangeRates, LiveExchangeRate } from '../types';
import { convertStockPrice, formatPrice, convertArabicToLatinNumerals } from '../utils/priceConverter';

interface StockDetailProps {
    stockData: StockPrice;
    onBack: () => void;
    currency: Currency;
    rates: ExchangeRates | null;
    liveRates: LiveExchangeRate[];
}

const FormattedStockPrice: React.FC<{ value: number; currency: Currency; rates: ExchangeRates | null; liveRates: LiveExchangeRate[] }> = ({ value, currency, rates, liveRates }) => {
    const convertedPrice = convertStockPrice(value, currency, rates, liveRates);
    if (convertedPrice === null) return <>...</>;
    const formatted = formatPrice(convertedPrice, currency);
    
    const separator = (1.1).toLocaleString(currency.locale).substring(1, 2);
    const parts = formatted.split(separator);

    if (parts.length < 2) return <>{formatted}</>;
    
    const lastPartSegments = parts[1].match(/^(\d+)(.*)/s);
    if (!lastPartSegments) return <>{formatted}</>;

    return (
        <>
            {parts[0]}
            <span className="font-bold text-[1.2em] relative top-[0.05em] mx-[1px]">{separator}</span>
            {lastPartSegments[1]}
            {lastPartSegments[2]}
        </>
    );
};

export const StockDetail: React.FC<StockDetailProps> = ({ stockData, onBack, currency, rates, liveRates }) => {
    const [shares, setShares] = useState<string>('1');

    const basePriceUSD = stockData.price;

    const handleSharesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const latinValue = convertArabicToLatinNumerals(value);
        if (latinValue === '' || /^\d*\.?\d*$/.test(latinValue)) {
            setShares(value);
        }
    };

    const numericShares = parseFloat(convertArabicToLatinNumerals(shares)) || 0;
    const totalValueInUSD = basePriceUSD * numericShares;

    return (
        <div className="animate-fade-in max-w-3xl mx-auto" style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
            <button onClick={onBack} className="flex items-center gap-2 text-amber-600 dark:text-amber-500 hover:text-amber-500 dark:hover:text-amber-400 transition-colors mb-8 font-bold text-lg focus:outline-none focus:ring-2 focus:ring-amber-500 rounded-md p-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor" transform="scale(-1, 1)">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                العودة
            </button>
            
            <div className="bg-white/70 dark:bg-zinc-900 backdrop-blur-sm border border-slate-200 dark:border-zinc-800 rounded-xl shadow-lg dark:shadow-xl dark:shadow-black/30 overflow-hidden">
                <div className="p-6 sm:p-8 bg-gradient-to-br from-green-400/10 to-transparent flex items-center gap-4">
                     <img src={stockData.logoUrl} alt={`${stockData.name} logo`} className="w-16 h-16 object-contain bg-white p-1 rounded-full shadow-lg border-2 border-slate-300 dark:border-zinc-700"/>
                     <div>
                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100">{stockData.name}</h2>
                         <p className="text-slate-500 dark:text-slate-400">{stockData.ticker}</p>
                        <p className={`text-4xl sm:text-5xl font-bold mt-2 text-slate-900 dark:text-slate-100`}>
                            <FormattedStockPrice value={basePriceUSD} currency={currency} rates={rates} liveRates={liveRates} />
                        </p>
                    </div>
                </div>

                <div className="p-6 sm:p-8 border-t border-slate-200 dark:border-zinc-800">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">حاسبة قيمة الأسهم</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">أدخل عدد الأسهم لحساب قيمتها الإجمالية</p>
                    
                    <div className="mt-6 grid grid-cols-1">
                        <div>
                            <label htmlFor="shares" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">عدد الأسهم</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    id="shares"
                                    value={shares}
                                    onChange={handleSharesChange}
                                    className="w-full bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-lg py-3 pr-4 pl-20 text-right text-2xl font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    placeholder="0"
                                    aria-label="عدد الأسهم"
                                />
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400">سهم</span>
                            </div>
                        </div>
                    </div>
                    
                    { numericShares > 0 && (
                        <div className="mt-4 pt-4 border-t border-slate-300/50 dark:border-zinc-700/50 text-center">
                            <p className="text-sm text-amber-600 dark:text-amber-500">القيمة الإجمالية</p>
                            <p className="text-4xl font-bold text-slate-900 dark:text-white mt-1">
                                <FormattedStockPrice value={totalValueInUSD} currency={currency} rates={rates} liveRates={liveRates} />
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};