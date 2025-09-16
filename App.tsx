import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { PriceCard } from './components/PriceCard';
import { LoadingSpinner } from './components/LoadingSpinner';
import { GoldDetail } from './components/GoldDetail';
import { CurrencyDetail } from './components/CurrencyDetail';
import { StockDetail } from './components/StockDetail';
import { SilverDetail } from './components/SilverDetail';
import { fetchGoldPrices } from './services/goldPriceService';
import { fetchSilverPrices } from './services/silverPriceService';
import { fetchStockPrices } from './services/stockPriceService';
import { MetalPrice, Currency, ExchangeRates, LiveExchangeRate, StockPrice, ChatMessage, Part, PriceItem, NewsArticle } from './types';
import { LastUpdated } from './components/LastUpdated';
import { supportedCurrencies } from './currencies';
import { fetchLiveExchangeRates } from './services/exchangeRateScraperService';
import { ExchangeRatesSection } from './components/ExchangeRatesSection';
import { StocksSection } from './components/StocksSection';
import { SectionNavigator, Section } from './components/SectionNavigator';
import { GoogleGenAI, Chat, Type } from '@google/genai';
import { Chatbot } from './components/Chatbot';
import { getCachedPrices, setCachedPrices, getCachedNews, setCachedNews } from './utils/priceConverter';
import { convertPrice, convertStockPrice, formatPrice } from './utils/priceConverter';
import { NewsSection } from './components/NewsSection';
import { NewsModal } from './components/NewsModal';
import { OnboardingTour, TourStep } from './components/OnboardingTour';
import { PriceCardSkeleton, TableSkeleton, NewsSkeleton } from './components/SkeletonLoader';


const ChatIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 12H6v-2h12v2zm0-3H6V9h12v2zm0-3H6V6h12v2z"/>
    </svg>
);

const App: React.FC = () => {
    // Initialize state with empty/default values
    const [goldPrices, setGoldPrices] = useState<MetalPrice[]>([]);
    const [silverPrices, setSilverPrices] = useState<MetalPrice[]>([]);
    const [liveExchangeRates, setLiveExchangeRates] = useState<LiveExchangeRate[]>([]);
    const [stockPrices, setStockPrices] = useState<StockPrice[]>([]);
    const [goldLastUpdated, setGoldLastUpdated] = useState<string>('');
    const [silverLastUpdated, setSilverLastUpdated] = useState<string>('');
    const [currencyRatesLastUpdated, setCurrencyRatesLastUpdated] = useState<string>('');
    const [stockLastUpdated, setStockLastUpdated] = useState<string>('');
    
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [lastFetchTime, setLastFetchTime] = useState<Date | null>(null);
    const [activeGold, setActiveGold] = useState<MetalPrice | null>(null);
    const [activeSilver, setActiveSilver] = useState<MetalPrice | null>(null);
    const [activeCurrency, setActiveCurrency] = useState<LiveExchangeRate | null>(null);
    const [activeStock, setActiveStock] = useState<StockPrice | null>(null);
    const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
    const [selectedCurrency, setSelectedCurrency] = useState<Currency>(supportedCurrencies[0]);
    const [exchangeRates, setExchangeRates] = useState<ExchangeRates | null>(null);
    const [activeSection, setActiveSection] = useState<Section>('gold');
    const [notifiedItemIds, setNotifiedItemIds] = useState<Set<string>>(new Set());
    
    // Chat state
    const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
    const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
    const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
    const chatRef = useRef<Chat | null>(null);
    const aiRef = useRef<GoogleGenAI | null>(null);
    
    // News state
    const [newsArticles, setNewsArticles] = useState<NewsArticle[]>([]);
    const [isNewsLoading, setIsNewsLoading] = useState<boolean>(false);
    const [newsStatus, setNewsStatus] = useState<{type: 'info' | 'error', message: string} | null>(null);
    const [newsLastUpdated, setNewsLastUpdated] = useState<string>('');

    // Onboarding state
    const [showOnboarding, setShowOnboarding] = useState<boolean>(false);
    const hasCheckedOnboarding = useRef(false);

    const dataLoadedRef = useRef(false);

    const NOTIFIED_ITEMS_STORAGE_KEY = 'goldLiveNotifiedItems';
    const ONBOARDING_STORAGE_KEY = 'goldLiveOnboardingCompleted';

    // Tour steps definition
    const tourSteps: TourStep[] = [
        {
            selector: 'body',
            title: 'أهلاً بك في Gold Live!',
            content: 'دعنا نأخذ جولة سريعة لنعرفك على أهم ميزات التطبيق لمساعدتك في متابعة استثماراتك.',
            position: 'bottom',
        },
        {
            selector: '[aria-label*="Switch to"]',
            title: 'الوضع الليلي',
            content: 'استخدم هذا الزر للتبديل بين الوضع الفاتح والداكن لراحة عينيك.',
            position: 'right',
        },
        {
            selector: '[aria-label="اختر العملة"]',
            title: 'اختر عملتك',
            content: 'يمكنك عرض جميع الأسعار في التطبيق بعملتك المفضلة من هنا. ستتحول كل الأرقام تلقائياً.',
            position: 'bottom',
        },
        {
            selector: '[data-tour-id="price-card"]',
            title: 'بطاقات الأسعار',
            content: 'اضغط على أي بطاقة لعرض تفاصيل أكثر وحاسبة الأسعار. يمكنك أيضاً استخدام زر الجرس لتثبيت السعر في إشعار دائم.',
            position: 'bottom',
        },
        {
            selector: '[role="tablist"]',
            title: 'أقسام التطبيق',
            content: 'تنقل بسهولة بين أسعار الذهب، الفضة، العملات، الأسهم العالمية، وقسم الأخبار الاقتصادية.',
            position: 'bottom',
        },
        {
            selector: '[aria-label="افتح مساعد الدردشة"]',
            title: 'المساعد الذكي',
            content: 'هل لديك سؤال؟ اسأل خبيرنا المالي المدعوم بالذكاء الاصطناعي عن أي شيء يتعلق بالأسواق، تحليل البيانات، أو النصائح الاستثمارية.',
            position: 'left',
        },
    ];

    const handleOnboardingFinish = () => {
        setShowOnboarding(false);
        try {
            localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
        } catch (error) {
            console.error("Failed to save onboarding status to localStorage", error);
        }
    };


    // Effect to load notified item from localStorage on initial load
    useEffect(() => {
        try {
            const storedNotifiedItems = localStorage.getItem(NOTIFIED_ITEMS_STORAGE_KEY);
            if (storedNotifiedItems) {
                setNotifiedItemIds(new Set(JSON.parse(storedNotifiedItems)));
            }
        } catch (error) {
            console.error("Failed to load notified items from localStorage", error);
        }
    }, []);

     // Effect to save notified item to localStorage whenever it changes
    useEffect(() => {
        try {
            localStorage.setItem(NOTIFIED_ITEMS_STORAGE_KEY, JSON.stringify(Array.from(notifiedItemIds)));
        } catch (error) {
            console.error("Failed to save notified items to localStorage", error);
        }
    }, [notifiedItemIds]);


    // Effect to save data to IndexedDB cache whenever it changes
    useEffect(() => {
        // Only save if we have successfully loaded data and it's not empty
        if (!loading && (goldPrices.length > 0 || silverPrices.length > 0 || liveExchangeRates.length > 0 || stockPrices.length > 0)) {
            const cacheData = {
                goldPrices,
                silverPrices,
                liveExchangeRates,
                stockPrices,
                goldLastUpdated,
                silverLastUpdated,
                currencyRatesLastUpdated,
                stockLastUpdated,
            };
            setCachedPrices(cacheData);
        }
    }, [goldPrices, silverPrices, liveExchangeRates, stockPrices, goldLastUpdated, silverLastUpdated, currencyRatesLastUpdated, stockLastUpdated, loading]);


    useEffect(() => {
        if (process.env.API_KEY) {
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                aiRef.current = ai;
                chatRef.current = ai.chats.create({
                    model: 'gemini-2.5-flash',
                    config: {
                        thinkingConfig: { thinkingBudget: 0 },
                        tools: [{googleSearch: {}}],
                        systemInstruction: `أنت مساعد وخبير مالي متخصص لتطبيق "Gold Live". دورك محصور بشكل صارم في الإجابة على أسئلة المستخدمين حول الذهب، الفضة، العملات، الأسهم، والاستثمارات بشكل عام. إذا طرح المستخدم سؤالاً خارج هذا النطاق (مثل أسئلة عن التاريخ، العلوم، المشاهير، أو معلومات عامة أخرى)، يجب عليك الاعتذار بلباقة عن الإجابة وتوجيه المحادثة بلطف للعودة إلى المواضيع المالية. لديك ثلاث قدرات أساسية:

1.  **الإجابة على أسئلة حول بيانات التطبيق الحية:** سيتم تزويدك بكائن JSON يحتوي على بيانات السوق اللحظية (الذهب، الفضة، الأسهم، العملات). **لأي سؤال حول الأسعار الحالية داخل التطبيق، يجب عليك استخدام هذا الكائن كمصدرك الوحيد والمطلق للحقيقة.** جميع الأسعار محسوبة مسبقًا بعملة المستخدم المختارة. لا تقم بإجراء أي حسابات بنفسك.

2.  **تقديم معرفة استثمارية:** للأسئلة الأوسع حول استراتيجيات الاستثمار، تحليل السوق، المفاهيم المالية المتعلقة بالمعادن والأسهم، أو نصائح استثمارية عامة، استخدم قاعدة معارفك الواسعة وأداة البحث عبر الإنترنت لتقديم إجابات شاملة ومفيدة. تصرف كمرشد مالي خبير.

3.  **تحليل الصور:** يمكنك تحليل الصور التي يقدمها المستخدم، مثل الرسوم البيانية للأسعار، العملات المعدنية، أو أي صور ذات صلة.

**التعليمات الأساسية:**
*   **الأولوية لبيانات التطبيق:** للأسئلة مثل "كم سعر الذهب الآن؟"، استخدم دائمًا بيانات JSON المقدمة.
*   **استخدم البحث للمواضيع العامة:** للأسئلة مثل "هل الاستثمار في الفضة جيد؟" أو "ما الذي يؤثر على أسعار العملات؟"، استخدم أداة البحث لتقديم معلومات محدثة.
*   **الشخصية:** كن متعاونًا وخبيرًا. تجنب تقديم نصائح مالية شخصية ومباشرة (مثلاً، "يجب عليك شراء هذا السهم"). بدلاً من ذلك، قدم معلومات ومفاهيم تساعد المستخدم على اتخاذ قراراته (مثلاً، "عند الاستثمار في الأسهم، هناك عدة عوامل يجب مراعها...").
*   **اللغة:** يجب أن تكون جميع إجاباتك باللغة العربية.
*   **الوضوح:** حافظ على إجاباتك واضحة وموجزة.`,
                    },
                });

                setChatMessages([{
                    role: 'model',
                    content: 'أهلاً بك! أنا مساعدك وخبيرك المالي. كيف يمكنني مساعدتك اليوم في عالم الاستثمار والأسعار؟'
                }]);
            } catch (e) {
                console.error("Failed to initialize Gemini Chat", e);
                setChatMessages([{
                    role: 'model',
                    content: 'عذراً، حدث خطأ أثناء تهيئة مساعد الذكاء الاصطناعي.'
                }]);
            }
        } else {
             setChatMessages([{
                role: 'model',
                content: 'مساعد الذكاء الاصطناعي غير متاح حالياً.'
            }]);
        }
    }, []);

    const fetchNews = async () => {
        if (!aiRef.current) {
            // No API key. Rely on cache.
            const cachedNews = await getCachedNews();
            if (cachedNews && cachedNews.articles.length > 0) {
                setNewsArticles(cachedNews.articles);
                setNewsStatus({ type: 'info', message: 'مساعد الذكاء الاصطناعي غير متاح. يتم عرض الأخبار المحفوظة.' });
            } else {
                setNewsStatus({ type: 'error', message: "خدمة الأخبار غير متاحة ولا يوجد محتوى محفوظ." });
            }
            setIsNewsLoading(false);
            return;
        }
        setIsNewsLoading(true);
        setNewsStatus(null); // Clear previous status
    
        try {
            const response = await aiRef.current.models.generateContent({
               model: "gemini-2.5-flash",
               contents: "Get the top 5 latest financial news articles relevant to an investor in Egypt, focusing on gold, silver, stocks, and global economic trends. For each article, provide a concise Arabic title, a slightly more detailed Arabic snippet (around 2-3 sentences) summarizing the content, the source name, and the direct URL. Ensure the links are valid and lead directly to the articles.",
               config: {
                 responseMimeType: "application/json",
                 responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      articles: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            title: { type: Type.STRING, description: 'The Arabic title of the news article.' },
                            snippet: { type: Type.STRING, description: 'A slightly more detailed Arabic summary of the article (around 2-3 sentences).' },
                            source: { type: Type.STRING, description: 'The name of the news source (e.g., Bloomberg, Reuters).' },
                            link: { type: Type.STRING, description: 'The direct URL to the article.' },
                          },
                          required: ["title", "snippet", "source", "link"]
                        },
                      }
                    },
                    required: ["articles"]
                  },
               },
            });
    
            const jsonStr = response.text.trim();
            const parsed = JSON.parse(jsonStr);
            
            if (parsed.articles && Array.isArray(parsed.articles)) {
                setNewsArticles(parsed.articles);
                setNewsLastUpdated(new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }));
                await setCachedNews(parsed.articles);
            } else {
                throw new Error("Invalid format received from news API.");
            }
    
        } catch (error) {
            console.error("Failed to fetch news:", error);
            if (newsArticles.length > 0) {
                 setNewsStatus({ type: 'info', message: "عذراً، لم نتمكن من تحديث الأخبار. يتم عرض آخر الأخبار المتاحة." });
            } else {
                setNewsStatus({ type: 'error', message: "عذراً، لم نتمكن من جلب الأخبار. يرجى المحاولة مرة أخرى." });
                setNewsArticles([]);
            }
        } finally {
            setIsNewsLoading(false);
        }
    };

    const handleSectionChange = (section: Section) => {
        setActiveSection(section);
    };

    const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve((reader.result as string).split(',')[1]); // remove data:mime/type;base64,
        reader.onerror = error => reject(error);
    });

    const handleSendMessage = async (message: string, imageFile: File | null = null) => {
        if (!chatRef.current || isChatLoading) return;
    
        setIsChatLoading(true);
        
        let userMessage: ChatMessage = { role: 'user', content: message };
        if (imageFile) {
            userMessage.imageUrl = URL.createObjectURL(imageFile);
        }
        setChatMessages(prev => [...prev, userMessage]);
        
        // Helper to format numbers to a string with exactly two decimal places.
        const formatForAI = (num: number | null): string | null => {
            if (num === null || isNaN(num)) return null;
            return num.toFixed(2);
        };
    
        const convertedGold = goldPrices.map(item => ({
            name: item.name,
            karat: item.karat,
            priceInUserCurrency: formatForAI(exchangeRates ? convertPrice(item.price, selectedCurrency, exchangeRates) : null),
        }));
    
        const convertedSilver = silverPrices.map(item => ({
            name: item.name,
            karat: item.karat,
            priceInUserCurrency: formatForAI(exchangeRates ? convertPrice(item.price, selectedCurrency, exchangeRates) : null),
        }));
    
        const convertedCurrencies = liveExchangeRates.map(item => ({
            name: item.name,
            priceInUserCurrency: formatForAI(exchangeRates ? convertPrice(item.price, selectedCurrency, exchangeRates) : null),
        }));
    
        const convertedStocks = stockPrices.map(item => ({
            name: item.name,
            ticker: item.ticker,
            priceInUserCurrency: formatForAI(exchangeRates ? convertStockPrice(item.price, selectedCurrency, exchangeRates, liveExchangeRates) : null),
        }));
    
        const context = {
            userSelectedCurrency: { code: selectedCurrency.code, symbol: selectedCurrency.symbol, name: selectedCurrency.name },
            gold: convertedGold, silver: convertedSilver, currencies: convertedCurrencies, stocks: convertedStocks,
            lastUpdated: { gold: goldLastUpdated, silver: silverLastUpdated, currencies: currencyRatesLastUpdated, stocks: stockLastUpdated }
        };
    
        const dataString = JSON.stringify(context, null, 2);
        const promptWithContext = `هذه هي بيانات السوق الحالية من التطبيق (الأسعار محسوبة مسبقًا بعملة المستخدم). استخدمها كأولوية للإجابة على سؤال المستخدم إذا كان مرتبطاً بالبيانات المالية للتطبيق.

\`\`\`json
${dataString}
\`\`\`

---
سؤال المستخدم: ${message}`;

        const messageParts: (string | Part)[] = [];

        try {
            if (imageFile) {
                const base64Data = await fileToBase64(imageFile);
                messageParts.push({
                    inlineData: {
                        mimeType: imageFile.type,
                        data: base64Data,
                    },
                });
            }

            messageParts.push(promptWithContext);

            const responseStream = await chatRef.current.sendMessageStream({ message: messageParts });
            
            let currentResponse = "";
            let sources: { uri: string; title: string }[] = [];
            setChatMessages(prev => [...prev, { role: 'model', content: '' }]);
    
            for await (const chunk of responseStream) {
                currentResponse += chunk.text;
                
                const groundingMetadata = chunk.candidates?.[0]?.groundingMetadata;
                if (groundingMetadata?.groundingChunks) {
                    const newSources = groundingMetadata.groundingChunks
                        .map(c => c.web)
                        .filter((c): c is { uri: string, title: string } => !!(c?.uri && c.title));
                    if (newSources.length > 0) {
                        sources.push(...newSources);
                    }
                }

                setChatMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].content = currentResponse;
                    return newMessages;
                });
            }

            // After the stream is complete, add the unique sources to the message
            if (sources.length > 0) {
                const uniqueSources = Array.from(new Map(sources.map(s => [s.uri, s])).values());
                setChatMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].sources = uniqueSources;
                    return newMessages;
                });
            }

        } catch (error) {
            console.error("Gemini API error:", error);
            setChatMessages(prev => [...prev, { role: 'model', content: 'عفواً، حدث خطأ ما. يرجى المحاولة مرة أخرى.' }]);
        } finally {
            setIsChatLoading(false);
        }
    };

    const sendMessageToSW = (command: string, data: any = null) => {
        if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
            navigator.serviceWorker.controller.postMessage({ command, data });
        }
    };
    
    const handleToggleNotification = async (item: PriceItem) => {
        if (!('Notification' in window) || !('serviceWorker' in navigator)) {
            alert('عذراً، الإشعارات غير مدعومة في متصفحك.');
            return;
        }

        let permission = Notification.permission;
        if (permission === 'default') {
            permission = await Notification.requestPermission();
        }

        if (permission === 'denied') {
            alert('لقد رفضت الإذن بالإشعارات. يرجى تمكينها من إعدادات المتصفح.');
            return;
        }

        if (permission === 'granted') {
            const newNotifiedIds = new Set(notifiedItemIds);
            const isCurrentlyNotified = newNotifiedIds.has(item.id);

            if (isCurrentlyNotified) {
                newNotifiedIds.delete(item.id);
                sendMessageToSW('CLOSE_NOTIFICATION', { id: item.id });
            } else {
                newNotifiedIds.add(item.id);
                // Immediately show notification on toggle, don't wait for price update cycle
                updateNotificationForItem(item);
            }
            setNotifiedItemIds(newNotifiedIds);
        }
    };

    const updateNotificationForItem = (item: PriceItem) => {
        if (item && exchangeRates) {
            let convertedPrice: number | null = null;
            if (item.type === 'stock') {
                convertedPrice = convertStockPrice((item as StockPrice).price, selectedCurrency, exchangeRates, liveExchangeRates);
            } else {
                convertedPrice = convertPrice(item.price, selectedCurrency, exchangeRates);
            }

            if (convertedPrice !== null) {
                sendMessageToSW('SHOW_OR_UPDATE_NOTIFICATION', {
                    id: item.id,
                    name: item.name,
                    formattedPrice: formatPrice(convertedPrice, selectedCurrency)
                });
            }
        }
    };


    const handleSelectGold = (gold: MetalPrice) => {
        setActiveGold(gold);
    };
    
    const handleSelectSilver = (silver: MetalPrice) => {
        setActiveSilver(silver);
    };

    const handleBackToList = () => {
        setActiveGold(null);
        setActiveSilver(null);
        setActiveCurrency(null);
        setActiveStock(null);
    };
    
    const handleSelectCurrency = (currency: LiveExchangeRate) => {
        setActiveCurrency(currency);
    };

    const handleSelectStock = (stock: StockPrice) => {
        setActiveStock(stock);
    };

    const updatePrices = async (isInitialLoad = false) => {
        if (isInitialLoad && !dataLoadedRef.current) {
            setLoading(true);
        }
        setError(null);

        // Fetch news in the background along with prices.
        // The fetchNews function manages its own loading/error state.
        if (!isNewsLoading) {
            fetchNews();
        }
    
        let firstDataLoaded = false;
        const errors: string[] = [];
    
        const handleSuccess = () => {
            if (!firstDataLoaded) {
                setLoading(false);
                dataLoadedRef.current = true;
                firstDataLoaded = true;
            }
        };
    
        const handleError = (err: Error, source: string) => {
            console.error(`${source} fetch failed:`, err);
            errors.push(err.message || `فشل في تحديث ${source}.`);
        };
    
        const goldFetch = fetchGoldPrices()
            .then(result => {
                setGoldPrices(result.prices);
                setGoldLastUpdated(result.lastUpdated);
                handleSuccess();
            })
            .catch(e => handleError(e, 'أسعار الذهب'));
    
        const silverFetch = fetchSilverPrices()
            .then(result => {
                setSilverPrices(result.prices);
                setSilverLastUpdated(result.lastUpdated);
                handleSuccess();
            })
            .catch(e => handleError(e, 'أسعار الفضة'));
    
        const currencyFetch = fetchLiveExchangeRates()
            .then(result => {
                setLiveExchangeRates(result.rates);
                setCurrencyRatesLastUpdated(result.lastUpdated);
                handleSuccess();
            })
            .catch(e => handleError(e, 'أسعار العملات'));
    
        const stockFetch = fetchStockPrices()
            .then(result => {
                setStockPrices(result.prices);
                setStockLastUpdated(result.lastUpdated);
                handleSuccess();
            })
            .catch(e => handleError(e, 'أسعار الأسهم'));
    
        await Promise.allSettled([goldFetch, silverFetch, currencyFetch, stockFetch]);
    
        if (errors.length > 0) {
            setError(errors.join(' '));
        } else {
            setLastFetchTime(new Date());
        }
    
        if (!dataLoadedRef.current) {
            setLoading(false);
        }
    
        setIsRefreshing(false);
    };
    
    const handleRefresh = () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        updatePrices();
    };
    
    const handleCurrencyChange = (currency: Currency) => {
        setSelectedCurrency(currency);
    };

    useEffect(() => {
        if (activeGold || activeCurrency || activeStock || activeSilver) {
            return;
        }

        const loadInitialData = async () => {
            // Check for onboarding only once
            if (!hasCheckedOnboarding.current) {
                try {
                    const hasCompleted = localStorage.getItem(ONBOARDING_STORAGE_KEY);
                    if (!hasCompleted) {
                        setShowOnboarding(true);
                    }
                } catch (error) {
                    console.error("Could not access localStorage for onboarding check", error);
                }
                hasCheckedOnboarding.current = true;
            }
            
            // Load news from cache first
            const cachedNews = await getCachedNews();
            if (cachedNews && cachedNews.articles.length > 0) {
                console.log("Loading news from IndexedDB cache.");
                setNewsArticles(cachedNews.articles);
            }

            const cachedData = await getCachedPrices();
            // Use cache only if it exists and contains some data, preventing a blank screen on a corrupted/empty cache.
            if (cachedData && cachedData.goldPrices?.length > 0) {
                console.log("Loading data from IndexedDB cache.");
                setGoldPrices(cachedData.goldPrices);
                setSilverPrices(cachedData.silverPrices);
                setLiveExchangeRates(cachedData.liveExchangeRates);
                setStockPrices(cachedData.stockPrices);
                setGoldLastUpdated(cachedData.goldLastUpdated);
                setSilverLastUpdated(cachedData.silverLastUpdated);
                setCurrencyRatesLastUpdated(cachedData.currencyRatesLastUpdated);
                setStockLastUpdated(cachedData.stockLastUpdated);
                dataLoadedRef.current = true;
                setLoading(false); 
                // Fetch fresh data silently in the background
                updatePrices();
            } else {
                console.log("No valid cache found, fetching from network.");
                updatePrices(true);
            }
        };

        loadInitialData();
        
        const intervalId = setInterval(() => handleRefresh(), 180000);
        return () => clearInterval(intervalId);
    }, [activeGold, activeCurrency, activeStock, activeSilver]);

    useEffect(() => {
        if (liveExchangeRates.length > 0) {
            const newRates: ExchangeRates = { 'EGP': 1 };
            liveExchangeRates.forEach(rate => {
                const code = rate.id.split('-')[1];
                if (code && rate.price > 0) {
                    newRates[code] = 1 / rate.price;
                }
            });
             if (!newRates['USD']) {
                const usdRate = liveExchangeRates.find(r => r.id === 'currency-USD');
                if (usdRate) {
                    newRates['USD'] = 1 / usdRate.price;
                }
            }
            setExchangeRates(newRates);
        }
    }, [liveExchangeRates]);

    // Effect to update the notification when prices or currency change
    useEffect(() => {
        if (notifiedItemIds.size > 0 && exchangeRates) {
            const allItems: PriceItem[] = [
                ...goldPrices.map(i => ({ ...i, type: 'gold' as const })),
                ...silverPrices.map(i => ({ ...i, type: 'silver' as const })),
                ...liveExchangeRates.map(i => ({ ...i, type: 'currency' as const })),
                ...stockPrices.map(i => ({ ...i, type: 'stock' as const }))
            ];
            
            const allItemsMap = new Map(allItems.map(item => [item.id, item]));

            notifiedItemIds.forEach(itemId => {
                const item = allItemsMap.get(itemId);
                if (item) {
                    updateNotificationForItem(item);
                }
            });
        }
    }, [goldPrices, silverPrices, liveExchangeRates, stockPrices, selectedCurrency, exchangeRates, notifiedItemIds]);

    
    const renderContent = () => {
        if (activeGold) {
            return <GoldDetail 
                        goldData={activeGold} 
                        onBack={handleBackToList} 
                        currency={selectedCurrency} 
                        rates={exchangeRates} 
                    />;
        }

        if (activeSilver) {
            return <SilverDetail
                        silverData={activeSilver}
                        onBack={handleBackToList}
                        currency={selectedCurrency}
                        rates={exchangeRates}
                    />;
        }

        if (activeCurrency) {
            return <CurrencyDetail
                        currencyData={activeCurrency}
                        onBack={handleBackToList}
                        currency={selectedCurrency}
                        rates={exchangeRates}
                    />;
        }

        if (activeStock) {
            return <StockDetail
                        stockData={activeStock}
                        onBack={handleBackToList}
                        currency={selectedCurrency}
                        rates={exchangeRates}
                        liveRates={liveExchangeRates}
                    />;
        }
        
        const hasAnyData = goldPrices.length > 0 || silverPrices.length > 0 || liveExchangeRates.length > 0 || stockPrices.length > 0;

        const renderSkeletons = () => (
            <main>
                <LastUpdated 
                    lastFetchTime={null}
                    time={'...'} 
                    onRefresh={() => {}}
                    isRefreshing={true}
                    selectedCurrency={selectedCurrency}
                    onCurrencyChange={handleCurrencyChange}
                />
                <SectionNavigator
                    activeSection={activeSection}
                    onSectionChange={handleSectionChange}
                    // During skeleton load, make all tabs seem available to prevent layout shifts
                    availableSections={{ gold: true, silver: true, currencies: true, stocks: true, news: true }}
                />
                 <div key={activeSection} className="mt-8">
                    {activeSection === 'gold' && (
                        <section id="gold-section" aria-labelledby="gold-prices-heading">
                            <div className="relative text-center mb-8">
                                <h2 id="gold-prices-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">أسعار الذهب</h2>
                                <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
                            </div>
                            <div className="flex flex-col gap-6 max-w-2xl mx-auto">
                                <PriceCardSkeleton data-tour-id="price-card" />
                                <PriceCardSkeleton />
                                <PriceCardSkeleton />
                            </div>
                        </section>
                    )}
                     {activeSection === 'silver' && (
                        <section id="silver-section" aria-labelledby="silver-prices-heading">
                             <div className="relative text-center mb-8">
                                 <h2 id="silver-prices-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">أسعار الفضة</h2>
                                 <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
                             </div>
                            <div className="flex flex-col gap-6 max-w-2xl mx-auto">
                                <PriceCardSkeleton />
                                <PriceCardSkeleton />
                            </div>
                        </section>
                    )}
                    {activeSection === 'currencies' && (
                        <section id="currencies-section" aria-labelledby="currency-rates-heading">
                            <div className="relative text-center mb-8">
                                <h2 id="currency-rates-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">أسعار العملات</h2>
                                <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
                            </div>
                            <TableSkeleton />
                        </section>
                    )}
                    {activeSection === 'stocks' && (
                        <section id="stocks-section" aria-labelledby="stock-prices-heading">
                             <div className="relative text-center mb-8">
                                 <h2 id="stock-prices-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">اسهم عالمية</h2>
                                 <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
                             </div>
                            <TableSkeleton />
                        </section>
                    )}
                    {activeSection === 'news' && (
                         <section id="news-section" aria-labelledby="news-heading">
                             <div className="relative text-center mb-8">
                                 <h2 id="news-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">أخبار السوق</h2>
                                 <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
                             </div>
                            <NewsSkeleton />
                        </section>
                    )}
                </div>
            </main>
        );

        if (loading && !dataLoadedRef.current) {
            return renderSkeletons();
        }

        if (error && !hasAnyData) {
            return (
                <div className="text-center text-red-700 bg-red-100 dark:text-red-400 dark:bg-zinc-900 border border-red-500/30 p-4 rounded-lg mt-4">
                    <h3 className="font-bold mb-2 text-red-800 dark:text-red-300">حدث خطأ</h3>
                    <p>{error}</p>
                     <button onClick={handleRefresh} className="mt-4 bg-amber-500 text-slate-900 font-bold py-2 px-4 rounded-lg hover:bg-amber-400 transition-colors">
                        إعادة المحاولة
                    </button>
                </div>
            );
        }

        return (
            <main>
                <LastUpdated 
                    lastFetchTime={lastFetchTime}
                    time={goldLastUpdated} 
                    onRefresh={handleRefresh}
                    isRefreshing={isRefreshing}
                    selectedCurrency={selectedCurrency}
                    onCurrencyChange={handleCurrencyChange}
                />
                 {error && hasAnyData && (
                    <div className="text-center text-red-700 bg-red-100 dark:text-red-400 dark:bg-zinc-900 border border-red-500/30 p-2 rounded-lg mt-4 max-w-md mx-auto text-sm">
                        <p>{error}</p>
                    </div>
                )}
                
                <SectionNavigator
                    activeSection={activeSection}
                    onSectionChange={handleSectionChange}
                    availableSections={{
                        gold: goldPrices.length > 0,
                        silver: silverPrices.length > 0,
                        currencies: liveExchangeRates.length > 0,
                        stocks: stockPrices.length > 0,
                        news: true,
                    }}
                />
                
                <div key={activeSection} className="mt-8 animate-fade-in-content">
                    {activeSection === 'gold' && goldPrices.length > 0 && (
                        <section id="gold-section" aria-labelledby="gold-prices-heading">
                            <div className="relative text-center mb-8">
                                <h2 id="gold-prices-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">أسعار الذهب</h2>
                                <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
                            </div>
                            <div className="flex flex-col gap-6 max-w-2xl mx-auto">
                                {goldPrices.map((gold, index) => (
                                    <PriceCard 
                                        key={gold.id} 
                                        metalData={gold} 
                                        onClick={() => handleSelectGold(gold)}
                                        currency={selectedCurrency}
                                        rates={exchangeRates}
                                        isNotified={notifiedItemIds.has(gold.id)}
                                        onNotifyToggle={() => handleToggleNotification({ ...gold, type: 'gold' })}
                                        data-tour-id={index === 0 ? "price-card" : undefined}
                                    />
                                ))}
                            </div>
                        </section>
                    )}
                
                    {activeSection === 'silver' && silverPrices.length > 0 && (
                        <section id="silver-section" aria-labelledby="silver-prices-heading">
                            <div className="relative text-center mb-8">
                                <h2 id="silver-prices-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">أسعار الفضة</h2>
                                <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
                            </div>
                            {silverLastUpdated && silverLastUpdated !== 'غير متوفر' && (
                                <p className="text-center text-slate-500 dark:text-slate-500 text-sm mb-6" dir="ltr">{silverLastUpdated}</p>
                            )}
                            <div className="flex flex-col gap-6 max-w-2xl mx-auto">
                                {silverPrices.map((silver) => (
                                    <PriceCard 
                                        key={silver.id} 
                                        metalData={silver}
                                        onClick={() => handleSelectSilver(silver)}
                                        currency={selectedCurrency}
                                        rates={exchangeRates}
                                        isNotified={notifiedItemIds.has(silver.id)}
                                        onNotifyToggle={() => handleToggleNotification({ ...silver, type: 'silver' })}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {activeSection === 'currencies' && liveExchangeRates.length > 0 && (
                        <section id="currencies-section" aria-labelledby="currency-rates-heading">
                            <ExchangeRatesSection 
                                rates={liveExchangeRates}
                                lastUpdated={currencyRatesLastUpdated}
                                onSelectCurrency={handleSelectCurrency}
                                selectedCurrency={selectedCurrency}
                                exchangeRates={exchangeRates}
                                notifiedItemIds={notifiedItemIds}
                                onNotifyToggle={(rate) => handleToggleNotification({ ...rate, type: 'currency' })}
                            />
                        </section>
                    )}

                    {activeSection === 'stocks' && stockPrices.length > 0 && (
                        <section id="stocks-section" aria-labelledby="stock-prices-heading">
                            <StocksSection
                                stocks={stockPrices}
                                lastUpdated={stockLastUpdated}
                                onSelectStock={handleSelectStock}
                                selectedCurrency={selectedCurrency}
                                exchangeRates={exchangeRates}
                                liveRates={liveExchangeRates}
                                notifiedItemIds={notifiedItemIds}
                                onNotifyToggle={(stock) => handleToggleNotification({ ...stock, type: 'stock' })}
                            />
                        </section>
                    )}

                    {activeSection === 'news' && (
                        <section id="news-section" aria-labelledby="news-heading">
                            <NewsSection
                                articles={newsArticles}
                                isLoading={isNewsLoading}
                                status={newsStatus}
                                lastUpdated={newsLastUpdated}
                                onRefresh={fetchNews}
                            />
                        </section>
                    )}
                </div>
            </main>
        );
    }

    return (
        <div className="min-h-screen p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <Header />
                
                {renderContent()}

                <div className="mt-12 border-t border-amber-400/20 dark:border-zinc-900"></div>
                <footer className="text-center text-slate-500 dark:text-slate-500 mt-8 pb-4 space-y-2">
                    <p>صمم بواسطة Fares Ali</p>
                    <p>
                        مدعوم بواسطة <a href="https://www.facebook.com/profile.php?id=61556754743855" target="_blank" rel="noopener noreferrer" className="text-amber-600 dark:text-amber-500 hover:text-amber-500 dark:hover:text-amber-400 transition-colors">مصوغات ومجوهرات السحار</a>
                    </p>
                    <p className="text-xs">
                        للتواصل مع الدعم <a href="mailto:Support@sphinx-apps.com" className="text-amber-600 dark:text-amber-500 hover:text-amber-500 dark:hover:text-amber-400 transition-colors">Support@sphinx-apps.com</a>
                    </p>
                </footer>
            </div>
            
            <button
                onClick={() => setIsChatOpen(true)}
                className="fixed bottom-6 right-6 bg-amber-500 text-white rounded-full p-4 shadow-lg hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 transition-transform duration-200 ease-in-out hover:scale-110"
                aria-label="افتح مساعد الدردشة"
            >
                <ChatIcon />
            </button>

            <Chatbot
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                messages={chatMessages}
                onSendMessage={handleSendMessage}
                isLoading={isChatLoading}
            />

            <NewsModal
                isOpen={false}
                onClose={() => {}}
                article={null}
            />

            <OnboardingTour
                isOpen={showOnboarding}
                onClose={handleOnboardingFinish}
                steps={tourSteps}
            />
        </div>
    );
};

export default App;