import React, { useState, useEffect, useRef } from 'react';
import { StockPrice, Currency, ExchangeRates, LiveExchangeRate } from '../types';
import { convertStockPrice } from '../utils/priceConverter';
import { PriceDisplay } from './PriceCard';

interface StocksSectionProps {
    stocks: StockPrice[];
    lastUpdated: string;
    onSelectStock: (stock: StockPrice) => void;
    selectedCurrency: Currency;
    exchangeRates: ExchangeRates | null;
    liveRates: LiveExchangeRate[];
    notifiedItemIds: Set<string>;
    onNotifyToggle: (stock: StockPrice) => void;
}

const BellIcon: React.FC<{ isNotified: boolean; className?: string }> = ({ isNotified, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} viewBox="0 0 24 24" fill="currentColor">
        {isNotified ? (
            <path fillRule="evenodd" d="M11.5 22a2.5 2.5 0 002.5-2.5h-5a2.5 2.5 0 002.5 2.5zM19 16v-6a7 7 0 00-6-6.92V3a1 1 0 00-2 0v.08A7 7 0 005 10v6l-2 2h18l-2-2z" clipRule="evenodd" />
        ) : (
            <path fillRule="evenodd" d="M19 16v-6a7 7 0 00-7-7 7 7 0 00-7 7v6l-2 2h18l-2-2zm-5.5 0h-3v-6a3.5 3.5 0 017 0v6h-3zM11.5 22a2.5 2.5 0 002.5-2.5h-5a2.5 2.5 0 002.5 2.5z" clipRule="evenodd" />
        )}
    </svg>
);



export const StocksSection: React.FC<StocksSectionProps> = ({ stocks, lastUpdated, onSelectStock, selectedCurrency, exchangeRates, liveRates, notifiedItemIds, onNotifyToggle }) => {
    const prevStocksRef = useRef<Map<string, StockPrice>>(new Map());

    useEffect(() => {
        const newStocksMap = new Map<string, StockPrice>();
        stocks.forEach(stock => newStocksMap.set(stock.id, stock));
        prevStocksRef.current = newStocksMap;
    }, [stocks]);

    return (
        <div>
            <div className="relative text-center mb-8">
                <h2 id="stock-prices-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">اسهم عالمية</h2>
                <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
            </div>
             {lastUpdated && lastUpdated !== 'غير متوفر' && (
                <p className="text-center text-slate-500 dark:text-slate-500 text-sm mb-6" dir="ltr">{lastUpdated}</p>
            )}
            <div className="w-full bg-white/70 dark:bg-zinc-900 backdrop-blur-sm border border-slate-200 dark:border-zinc-800 rounded-xl shadow-lg dark:shadow-xl dark:shadow-black/30 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="border-b border-slate-200 dark:border-zinc-800">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">الشركة</th>
                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-center">السعر ({selectedCurrency.symbol})</th>
                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-center">الاشعارات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stocks.map((stock, index) => {
                                const prevStock = prevStocksRef.current.get(stock.id);
                                const isLast = index === stocks.length - 1;
                                const isNotified = notifiedItemIds.has(stock.id);

                                const convertedPrice = convertStockPrice(stock.price, selectedCurrency, exchangeRates, liveRates);
                                const prevConvertedPrice = prevStock ? convertStockPrice(prevStock.price, selectedCurrency, exchangeRates, liveRates) : undefined;
                                
                                return (
                                     <tr 
                                        key={stock.id} 
                                        className={`${!isLast ? 'border-b border-slate-200 dark:border-zinc-800/80' : ''} group hover:bg-slate-100/50 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-within:bg-slate-100/50 dark:focus-within:bg-zinc-800`}
                                        onClick={() => onSelectStock(stock)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                onSelectStock(stock);
                                            }
                                        }}
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`عرض تفاصيل ${stock.name}`}
                                    >
                                        <td className="p-4 whitespace-nowrap">
                                            <div className="flex items-center gap-4">
                                                <img src={stock.logoUrl} alt={`${stock.name} logo`} className="w-10 h-10 object-contain bg-white rounded-full p-1 shadow-md border-2 border-slate-300 dark:border-zinc-700" />
                                                <div>
                                                    <span className="font-semibold text-slate-900 dark:text-slate-100 block">{stock.name}</span>
                                                    <span className="text-sm text-slate-500 dark:text-slate-400">{stock.ticker}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-lg text-slate-800 dark:text-slate-100 text-center">
                                            {convertedPrice !== null ? (
                                                <PriceDisplay price={convertedPrice} prevPrice={prevConvertedPrice} currency={selectedCurrency} />
                                            ) : (
                                                <span className="font-bold tabular-nums tracking-wider">...</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center items-center">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onNotifyToggle(stock);
                                                    }}
                                                    className={`p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                                                        isNotified
                                                        ? 'text-amber-500'
                                                        : 'text-slate-300 dark:text-zinc-600 group-hover:text-slate-400 dark:group-hover:text-zinc-500'
                                                    }`}
                                                    aria-label={isNotified ? `إلغاء إشعار ${stock.name}` : `تفعيل إشعار لـ ${stock.name}`}
                                                >
                                                    <BellIcon isNotified={isNotified} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};