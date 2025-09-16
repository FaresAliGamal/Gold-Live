import React, { useState, useEffect, useRef } from 'react';
import { MetalPrice, Currency, ExchangeRates } from '../types';
import { convertPrice, formatPrice } from '../utils/priceConverter';

declare var html2canvas: any;

interface PriceCardProps {
    metalData: MetalPrice;
    onClick?: () => void;
    currency: Currency;
    rates: ExchangeRates | null;
    isNotified: boolean;
    onNotifyToggle: () => void;
    'data-tour-id'?: string;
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


const PricePartDisplay: React.FC<{ value: string; locale: string; }> = ({ value, locale }) => {
    const separator = (1.1).toLocaleString(locale).substring(1, 2);
    const parts = value.split(separator);

    if (parts.length < 2) {
        return <>{value}</>;
    }

    const lastPartSegments = parts[1].match(/^(\d+)(.*)/s);

    if (!lastPartSegments) {
        return (
            <>
                {parts[0]}
                <span className="font-bold text-[1.2em] relative top-[0.05em] mx-[1px]">
                    {separator}
                </span>
                {parts[1]}
            </>
        );
    }

    return (
        <>
            {parts[0]}
            <span className="font-bold text-[1.2em] relative top-[0.05em] mx-[1px]">
                {separator}
            </span>
            {lastPartSegments[1]}
            {lastPartSegments[2]}
        </>
    );
};

export const FormattedNumber: React.FC<{ value: number; currency: Currency; minDigits?: number; maxDigits?: number; }> = ({ value, currency, minDigits = 2, maxDigits = 2 }) => {
    const formatted = value.toLocaleString(currency.locale, { minimumFractionDigits: minDigits, maximumFractionDigits: maxDigits });
    return <PricePartDisplay value={formatted} locale={currency.locale} />;
};

export const FormattedCurrency: React.FC<{ value: number; currency: Currency; rates: ExchangeRates | null; }> = ({ value, currency, rates }) => {
    const convertedPrice = rates ? convertPrice(value, currency, rates) : null;
    if (convertedPrice === null) return <>...</>;
    const formatted = formatPrice(convertedPrice, currency);
    return <PricePartDisplay value={formatted} locale={currency.locale} />;
};

export const PriceDisplay: React.FC<{ price: number, prevPrice?: number, currency: Currency }> = ({ price, prevPrice, currency }) => {
    const [change, setChange] = useState<'up' | 'down' | null>(null);
    const prevPriceRef = useRef<number|undefined>(prevPrice);

    useEffect(() => {
        if (prevPriceRef.current !== undefined && prevPriceRef.current !== price) {
            setChange(price > prevPriceRef.current ? 'up' : 'down');
            const timer = setTimeout(() => setChange(null), 1500);
            return () => clearTimeout(timer);
        }
    }, [price]);

    useEffect(() => {
        prevPriceRef.current = price;
    }, [price]);
    
    const animationClass = change === 'up' ? 'price-up' : change === 'down' ? 'price-down' : '';
    const colorClass = change 
        ? (change === 'up' ? 'text-green-500' : 'text-red-500') 
        : 'dark:text-white';


    return <span className={`font-bold tabular-nums tracking-wider ${animationClass} ${colorClass}`}><FormattedNumber value={price} currency={currency} maxDigits={2} /></span>;
};


const UpArrow: React.FC = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
    </svg>
);

const DownArrow: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const ShareIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6.002l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.367a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" />
    </svg>
);

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);


const CheckIcon: React.FC = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const SpinnerIcon: React.FC = () => (
    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const AppLogo: React.FC<{ className?: string }> = ({ className = "h-12 w-12" }) => (
    <svg className={className} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g clipPath="url(#clip0_8_2_pricecard)">
            <circle cx="32" cy="32" r="28" stroke="#FBBF24" strokeWidth="2.5"/>
            <path d="M12 48L22 38L30 44L42 30L55.5 14.5" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M49 14.5H55.5V21" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            <defs>
                <linearGradient id="dollarGradientPriceCard" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#FDE047'}} />
                    <stop offset="100%" style={{stopColor: '#FBBF24'}} />
                </linearGradient>
            </defs>
            <text x="32" y="44" fontFamily="Arial, sans-serif" fontSize="32" fontWeight="bold" fill="url(#dollarGradientPriceCard)" textAnchor="middle" stroke="#A16207" strokeWidth="0.5" strokeLinejoin="round">$</text>
            <g transform="translate(-2, 0)">
                <path d="M19 50L16 58H32L35 50H19Z" fill="#FBBF24" stroke="#A16207" strokeWidth="1" strokeLinejoin="round"/>
                <path d="M28 52L26 58" stroke="#A16207" strokeWidth="1" strokeLinejoin="round"/>
                <path d="M33 53L30 61H46L49 53H33Z" fill="#FBBF24" stroke="#A16207" strokeWidth="1" strokeLinejoin="round"/>
                <path d="M42 55L40 61" stroke="#A16207" strokeWidth="1" strokeLinejoin="round"/>
            </g>
            <g transform="translate(4, -3)">
                <circle cx="48" cy="49" r="8" fill="#D1D5DB" stroke="#4B5563" strokeWidth="1"/>
                <path d="M44 51L48 47L52 51" stroke="#6B7280" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <rect x="10" y="10" width="3" height="3" fill="#FBBF24" />
            <rect x="15" y="10" width="3" height="3" fill="#FBBF24" />
            <rect x="10" y="15" width="3" height="3" fill="#FBBF24" />
        </g>
        <defs>
            <clipPath id="clip0_8_2_pricecard">
                <rect width="64" height="64" fill="white"/>
            </clipPath>
        </defs>
    </svg>
);


export const PriceCard: React.FC<PriceCardProps> = ({ metalData, onClick, currency, rates, isNotified, onNotifyToggle, ...props }) => {
    const { name, price, karat } = metalData;
    const [change, setChange] = useState<'up' | 'down' | null>(null);
    const prevConvertedPriceRef = useRef<number | undefined>(undefined);

    const [isShared, setIsShared] = useState(false);
    const [isDownloaded, setIsDownloaded] = useState(false);
    const [generatingAction, setGeneratingAction] = useState<'share' | 'download' | null>(null);
    // Fix: Use an intersection type for the ref to satisfy TypeScript for the polymorphic `Tag` component which can be a button or a div.
    const cardRef = useRef<HTMLButtonElement & HTMLDivElement>(null);
    const actionButtonsRef = useRef<HTMLDivElement>(null);
    const shareHeaderRef = useRef<HTMLDivElement>(null);
    const shareFooterRef = useRef<HTMLDivElement>(null);
    const shareTimestampRef = useRef<HTMLSpanElement>(null);
    const notificationButtonRef = useRef<HTMLDivElement>(null);

    const convertedPrice = rates ? convertPrice(price, currency, rates) : null;

    useEffect(() => {
        if (prevConvertedPriceRef.current !== undefined && convertedPrice !== null && prevConvertedPriceRef.current !== convertedPrice) {
            setChange(convertedPrice > prevConvertedPriceRef.current ? 'up' : 'down');
            
            const timer = setTimeout(() => {
                setChange(null);
            }, 1500); 

            return () => clearTimeout(timer);
        }
    }, [convertedPrice]);
    
    useEffect(() => {
        prevConvertedPriceRef.current = convertedPrice ?? undefined;
    }, [convertedPrice]);

    const generateImage = async (elements: { [key: string]: HTMLElement | null }) => {
        if (!elements.card || !elements.timestamp || !elements.actionButtons || !elements.header || !elements.footer || !elements.notificationButton) {
            throw new Error("One or more refs are not attached to an element.");
        }
        elements.timestamp.innerText = new Date().toLocaleString('ar-EG', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        elements.actionButtons.style.display = 'none';
        elements.header.style.display = 'flex';
        elements.footer.style.display = 'block';
        elements.notificationButton.style.display = 'none';

        const isDarkMode = document.documentElement.classList.contains('dark');
        const originalStyles = {
            backgroundColor: elements.card.style.backgroundColor,
            backdropFilter: elements.card.style.backdropFilter,
            boxShadow: elements.card.style.boxShadow,
        };

        elements.card.style.backgroundColor = isDarkMode ? '#18181b' : '#ffffff';
        elements.card.style.backdropFilter = 'none';
        elements.card.style.boxShadow = 'none';

        try {
            const canvas = await html2canvas(elements.card, { scale: 2, useCORS: true });
            return await new Promise<Blob | null>(resolve => canvas.toBlob(blob => resolve(blob), 'image/png'));
        } finally {
            elements.card.style.backgroundColor = originalStyles.backgroundColor;
            elements.card.style.backdropFilter = originalStyles.backdropFilter;
            elements.card.style.boxShadow = originalStyles.boxShadow;
            elements.actionButtons.style.display = 'flex';
            elements.header.style.display = 'none';
            elements.footer.style.display = 'none';
            elements.notificationButton.style.display = 'block';
        }
    };

    const handleAction = async (actionType: 'share' | 'download', e: React.MouseEvent) => {
        e.stopPropagation();
        if (generatingAction) return;

        setGeneratingAction(actionType);

        try {
            const elements = {
                card: cardRef.current,
                actionButtons: actionButtonsRef.current,
                header: shareHeaderRef.current,
                footer: shareFooterRef.current,
                timestamp: shareTimestampRef.current,
                notificationButton: notificationButtonRef.current,
            };

            const blob = await generateImage(elements);
            if (!blob) {
                alert('فشل في إنشاء الصورة.');
                return;
            }

            const fileName = `gold-live-${metalData.id}-${Date.now()}.png`;
            const file = new File([blob], fileName, { type: 'image/png' });

            if (actionType === 'share') {
                const shareData = { files: [file], title: metalData.name, text: `السعر الحالي لـ ${metalData.name}` };
                if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share(shareData).catch(err => console.log('Share cancelled', err));
                    setIsShared(true);
                    setTimeout(() => setIsShared(false), 2000);
                } else {
                    alert('المشاركة غير مدعومة في هذا المتصفح. يمكنك استخدام زر التنزيل لحفظ الصورة.');
                }
            } else if (actionType === 'download') {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(file);
                link.download = fileName;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(link.href);
                setIsDownloaded(true);
                setTimeout(() => setIsDownloaded(false), 2000);
            }
        } catch (error) {
            console.error('Error during action:', error);
            alert('عذراً، حدث خطأ أثناء معالجة طلبك.');
        } finally {
            setGeneratingAction(null);
        }
    };

    const handleNotifyClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        onNotifyToggle();
    };

    const animationClass = change === 'up' ? 'price-up' : change === 'down' ? 'price-down' : '';
    const colorClass = change 
        ? (change === 'up' ? 'text-green-500' : 'text-red-500') 
        : 'dark:text-white';
    const arrowColor = change 
        ? (change === 'up' ? 'text-green-500' : 'text-red-500') 
        : 'text-transparent';
    
    const commonClasses = "relative w-full text-left bg-white/70 dark:bg-zinc-900 backdrop-blur-sm rounded-2xl p-6 shadow-xl dark:shadow-black/30";
    const interactiveClasses = "group transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-amber-500 ring-offset-2 ring-offset-slate-100 dark:ring-offset-zinc-950 dark:hover:ring-1 dark:hover:ring-amber-500/30";
    
    const Tag = onClick ? 'button' : 'div';

    return (
        <Tag
            ref={cardRef}
            onClick={onClick}
            className={`${commonClasses} ${onClick ? interactiveClasses : ''}`}
            aria-label={onClick ? `عرض تفاصيل ${name}` : undefined}
            {...props}
        >
            <div ref={shareHeaderRef} style={{display: 'none'}} className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-zinc-800">
                <AppLogo className="h-10 w-10" />
                <div>
                    <h1 className="text-lg font-black text-amber-500">Gold Live</h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400">أسعار الذهب لحظة بلحظة</p>
                </div>
            </div>

             <div ref={notificationButtonRef} className="absolute top-10 left-4 z-10">
                 <button
                    onClick={handleNotifyClick}
                    className={`p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                        isNotified 
                        ? 'text-amber-500 bg-amber-500/10' 
                        : 'text-slate-400 dark:text-zinc-500 hover:bg-slate-200/50 dark:hover:bg-zinc-800'
                    }`}
                    aria-label={isNotified ? `إلغاء إشعار ${name}` : `تفعيل إشعار لـ ${name}`}
                >
                    <BellIcon isNotified={isNotified} />
                </button>
            </div>

            <div className="flex justify-between items-start">
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 transition-colors">{name}</h3>
                 <div className="text-xs font-semibold bg-amber-500/10 text-amber-400 py-1 px-2.5 rounded-full">{karat}</div>
            </div>
            <div className="mt-8">
                <p className="text-sm text-slate-500 dark:text-slate-300">السعر الحالي</p>
                <div className="flex items-center gap-3 mt-1">
                     <p className={`text-4xl font-bold ${animationClass} ${colorClass}`}>
                        {convertedPrice !== null
                            ? <FormattedNumber value={convertedPrice} currency={currency} />
                            : '...'
                        }
                    </p>
                    <span className={`text-2xl font-semibold transition-colors duration-300 ${change ? 'text-inherit' : 'text-slate-500 dark:text-slate-200'}`}>{currency.symbol}</span>
                    <div className={`transition-colors duration-300 ${arrowColor}`}>
                        {change === 'up' && <UpArrow />}
                        {change === 'down' && <DownArrow />}
                    </div>
                </div>
            </div>

            <div ref={actionButtonsRef} className="flex justify-end items-center gap-2 mt-6 pt-6 border-t border-slate-200/50 dark:border-zinc-800/50">
                <button
                    onClick={(e) => handleAction('download', e)}
                    disabled={generatingAction !== null}
                    className={`flex items-center gap-2 text-xs font-bold py-2 px-3 rounded-lg transition-all duration-300 disabled:opacity-70 disabled:cursor-wait ${
                        isDownloaded 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400' 
                        : 'bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300 hover:bg-slate-300/70 dark:hover:bg-zinc-700/70'
                    }`}
                    aria-label="تنزيل الصورة"
                >
                    {generatingAction === 'download' ? (<><span>جاري...</span><SpinnerIcon /></>) 
                    : isDownloaded ? (<><span>تم التحميل!</span><CheckIcon /></>) 
                    : (<><span>تنزيل</span><DownloadIcon /></>)}
                </button>
                <button
                    onClick={(e) => handleAction('share', e)}
                    disabled={generatingAction !== null}
                    className={`flex items-center gap-2 text-xs font-bold py-2 px-3 rounded-lg transition-all duration-300 disabled:opacity-70 disabled:cursor-wait ${
                        isShared 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400' 
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-500 hover:bg-amber-500/20'
                    }`}
                    aria-label="مشاركة الصورة"
                >
                    {generatingAction === 'share' ? (<><span>جاري...</span><SpinnerIcon /></>) 
                    : isShared ? (<><span>تمت المشاركة!</span><CheckIcon /></>) 
                    : (<><span>مشاركة</span><ShareIcon /></>)}
                </button>
            </div>

            <div ref={shareFooterRef} style={{display: 'none'}} className="text-center text-xs text-slate-400 dark:text-zinc-500 pt-4 mt-4 border-t border-slate-200 dark:border-zinc-800">
                تمت المشاركة في <span ref={shareTimestampRef}></span>
            </div>
        </Tag>
    );
};