import React, { useState } from 'react';
import { LiveExchangeRate, Currency, ExchangeRates } from '../types';
import { convertArabicToLatinNumerals } from '../utils/priceConverter';
import { FormattedCurrency } from './PriceCard';

interface CurrencyDetailProps {
    currencyData: LiveExchangeRate;
    onBack: () => void;
    currency: Currency;
    rates: ExchangeRates | null;
}

export const CurrencyDetail: React.FC<CurrencyDetailProps> = ({ currencyData, onBack, currency, rates }) => {
    const [foreignAmount, setForeignAmount] = useState('1');
    const [egpAmount, setEgpAmount] = useState(currencyData.price.toFixed(2));

    const basePriceEGP = currencyData.price;

    const handleForeignChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const latinValue = convertArabicToLatinNumerals(value);

        if (latinValue === '' || /^\d*\.?\d*$/.test(latinValue)) {
            setForeignAmount(value);
            const numericValue = parseFloat(latinValue) || 0;
            const result = numericValue * basePriceEGP;
            setEgpAmount(result > 0 ? result.toFixed(2) : '');
        }
    };

    const handleEgpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const latinValue = convertArabicToLatinNumerals(value);

        if (latinValue === '' || /^\d*\.?\d*$/.test(latinValue)) {
            setEgpAmount(value);
            const numericValue = parseFloat(latinValue) || 0;
            const result = numericValue / basePriceEGP;
            setForeignAmount(result > 0 ? result.toFixed(2) : '');
        }
    };

    const currencyCode = currencyData.id.split('-')[1];
    // IDs for flags that need alignment to show key features when cropped.
    const wideFlags = ['currency-AED', 'currency-KWD', 'currency-QAR', 'currency-BHD', 'currency-TRY'];
    const objectPositionClass = wideFlags.includes(currencyData.id) ? 'object-[20%_center]' : '';

    return (
        <div className="animate-fade-in max-w-3xl mx-auto" style={{ animation: 'fadeIn 0.5s ease-in-out' }}>
            <style>{`
                @keyframes fadeIn { 
                    0% { opacity: 0; transform: translateY(20px); } 
                    100% { opacity: 1; transform: translateY(0); } 
                }
                .animate-fade-in { animation-name: fadeIn; }
                input[type=number]::-webkit-inner-spin-button, 
                input[type-number]::-webkit-outer-spin-button { 
                  -webkit-appearance: none; 
                  margin: 0; 
                }
                input[type=number] {
                  -moz-appearance: textfield;
                }
            `}</style>
            
            <button onClick={onBack} className="flex items-center gap-2 text-amber-600 dark:text-amber-500 hover:text-amber-500 dark:hover:text-amber-400 transition-colors mb-8 font-bold text-lg focus:outline-none focus:ring-2 focus:ring-amber-500 rounded-md p-1">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor" transform="scale(-1, 1)">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                العودة
            </button>
            
            <div className="bg-white/70 dark:bg-zinc-900 backdrop-blur-sm border border-slate-200 dark:border-zinc-800 rounded-xl shadow-lg dark:shadow-xl dark:shadow-black/30 overflow-hidden">
                <div className="p-6 sm:p-8 bg-gradient-to-br from-blue-400/10 to-transparent flex items-center gap-4">
                     <img src={currencyData.flagUrl} alt={`${currencyData.name} flag`} className={`w-16 h-16 rounded-full object-cover shadow-lg border-2 border-slate-300 dark:border-zinc-700 ${objectPositionClass}`}/>
                     <div>
                        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100">{currencyData.name}</h2>
                        <p className={`text-5xl sm:text-6xl font-bold mt-2 text-slate-900 dark:text-slate-100`}>
                            <FormattedCurrency value={basePriceEGP} currency={currency} rates={rates} />
                        </p>
                    </div>
                </div>
                
                <div className="p-6 sm:p-8 border-t border-slate-200 dark:border-zinc-800">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">محول العملات</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">أدخل قيمة للتحويل الفوري</p>
                    
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="foreign_amount" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">{currencyData.name}</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    id="foreign_amount"
                                    value={foreignAmount}
                                    onChange={handleForeignChange}
                                    className="w-full bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-lg py-3 pr-4 pl-20 text-right text-2xl font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    placeholder="0"
                                    aria-label={currencyData.name}
                                />
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400">{currencyCode}</span>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="egp_amount" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">الجنيه المصري</label>
                             <div className="relative">
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    id="egp_amount"
                                    value={egpAmount}
                                    onChange={handleEgpChange}
                                    className="w-full bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-lg py-3 pr-4 pl-20 text-right text-2xl font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    placeholder="0"
                                    aria-label="الجنيه المصري"
                                />
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400">EGP</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};