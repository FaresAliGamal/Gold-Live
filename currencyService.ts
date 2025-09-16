import { ExchangeRates } from '../types';

// This service, which provided mock data, is now obsolete.
// The application has been refactored to use live exchange rates for all currency conversions.
// The conversion rates are now calculated directly in `App.tsx` from the live data
// fetched by `services/exchangeRateScraperService.ts` to ensure all prices are accurate.

export const fetchExchangeRates = async (): Promise<ExchangeRates> => {
    // This function is no longer called by the application.
    return {};
};
