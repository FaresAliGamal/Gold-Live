import React from 'react';
import { Currency } from '../types';

interface CurrencySelectorProps {
    currencies: Currency[];
    selectedCurrency: Currency;
    onCurrencyChange: (currency: Currency) => void;
}

export const CurrencySelector: React.FC<CurrencySelectorProps> = ({ currencies, selectedCurrency, onCurrencyChange }) => {
    const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedCode = event.target.value;
        const newCurrency = currencies.find(c => c.code === selectedCode);
        if (newCurrency) {
            onCurrencyChange(newCurrency);
        }
    };

    return (
        <div className="relative">
            <select
                value={selectedCurrency.code}
                onChange={handleSelectChange}
                className="appearance-none w-full sm:w-auto bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-md py-2 pl-3 pr-10 text-sm font-semibold text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500 hover:border-slate-400 dark:hover:border-zinc-600 transition-colors cursor-pointer"
                aria-label="اختر العملة"
            >
                {currencies.map(currency => (
                    <option key={currency.code} value={currency.code}>
                        {currency.code} - {currency.name}
                    </option>
                ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500 dark:text-slate-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
        </div>
    );
};