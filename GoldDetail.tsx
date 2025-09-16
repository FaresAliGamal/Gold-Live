import React, { useState, useRef } from 'react';
import { MetalPrice, Currency, ExchangeRates } from '../types';
import { convertArabicToLatinNumerals } from '../utils/priceConverter';
import { FormattedCurrency } from './PriceCard';

declare var html2canvas: any;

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
        <g clipPath="url(#clip0_8_2_gold)">
            <circle cx="32" cy="32" r="28" stroke="#FBBF24" strokeWidth="2.5"/>
            <path d="M12 48L22 38L30 44L42 30L55.5 14.5" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M49 14.5H55.5V21" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            <defs>
                <linearGradient id="dollarGradientGold" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#FDE047'}} />
                    <stop offset="100%" style={{stopColor: '#FBBF24'}} />
                </linearGradient>
            </defs>
            <text x="32" y="44" fontFamily="Arial, sans-serif" fontSize="32" fontWeight="bold" fill="url(#dollarGradientGold)" textAnchor="middle" stroke="#A16207" strokeWidth="0.5" strokeLinejoin="round">$</text>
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
            <clipPath id="clip0_8_2_gold">
                <rect width="64" height="64" fill="white"/>
            </clipPath>
        </defs>
    </svg>
);


interface GoldDetailProps {
    goldData: MetalPrice;
    onBack: () => void;
    currency: Currency;
    rates: ExchangeRates | null;
}

export const GoldDetail: React.FC<GoldDetailProps> = ({ goldData, onBack, currency, rates }) => {
    const [weight, setWeight] = useState<string>('1');
    const [workmanship, setWorkmanship] = useState<string>(''); // This will now be a percentage
    const [isShared, setIsShared] = useState(false);
    const [isDownloaded, setIsDownloaded] = useState(false);
    const [generatingAction, setGeneratingAction] = useState<'share' | 'download' | null>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const actionButtonsRef = useRef<HTMLDivElement>(null);
    const shareHeaderRef = useRef<HTMLDivElement>(null);
    const shareFooterRef = useRef<HTMLDivElement>(null);
    const shareTimestampRef = useRef<HTMLSpanElement>(null);

    const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const latinValue = convertArabicToLatinNumerals(value);
        if (latinValue === '' || /^\d*\.?\d*$/.test(latinValue)) {
            setWeight(value);
        }
    };

    const handleWorkmanshipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        const latinValue = convertArabicToLatinNumerals(value);
        if (latinValue === '' || /^\d*\.?\d*$/.test(latinValue)) {
            setWorkmanship(value);
        }
    };

    const generateImage = async (elements: { [key: string]: HTMLElement | null }) => {
        if (!elements.card || !elements.timestamp || !elements.actionButtons || !elements.header || !elements.footer) {
            throw new Error("One or more refs are not attached to an element.");
        }
        elements.timestamp.innerText = new Date().toLocaleString('ar-EG', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        elements.actionButtons.style.display = 'none';
        elements.header.style.display = 'flex';
        elements.footer.style.display = 'block';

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
        }
    };

    const handleAction = async (actionType: 'share' | 'download') => {
        if (generatingAction) return;

        setGeneratingAction(actionType);

        try {
            const elements = {
                card: cardRef.current,
                actionButtons: actionButtonsRef.current,
                header: shareHeaderRef.current,
                footer: shareFooterRef.current,
                timestamp: shareTimestampRef.current,
            };

            const blob = await generateImage(elements);
            if (!blob) {
                alert('فشل في إنشاء الصورة.');
                return;
            }

            const fileName = `gold-live-${goldData.id}-${Date.now()}.png`;
            const file = new File([blob], fileName, { type: 'image/png' });

            if (actionType === 'share') {
                const shareData = { files: [file], title: goldData.name, text: `السعر الحالي لـ ${goldData.name}` };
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

    const numericWeight = parseFloat(convertArabicToLatinNumerals(weight)) || 0;
    const workmanshipPercentage = parseFloat(convertArabicToLatinNumerals(workmanship)) || 0;
    
    const basePriceEGP = goldData.price;
    
    const totalGoldPriceEGP = basePriceEGP * numericWeight;
    const totalWorkmanshipValueEGP = totalGoldPriceEGP * (workmanshipPercentage / 100);
    const calculatedPriceInEGP = totalGoldPriceEGP + totalWorkmanshipValueEGP;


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
            
            <div ref={cardRef} className="bg-white/70 dark:bg-zinc-900 backdrop-blur-sm border border-slate-200 dark:border-zinc-800 rounded-xl shadow-lg dark:shadow-xl dark:shadow-black/30 overflow-hidden">
                <div ref={shareHeaderRef} style={{display: 'none'}} className="flex items-center gap-3 p-6 sm:p-8 border-b border-slate-200 dark:border-zinc-800">
                    <AppLogo className="h-10 w-10" />
                    <div>
                        <h1 className="text-lg font-black text-amber-500">Gold Live</h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">أسعار الذهب لحظة بلحظة</p>
                    </div>
                </div>

                <div className="p-6 sm:p-8 bg-gradient-to-br from-amber-400/10 to-transparent">
                    <p className="text-sm text-amber-700 dark:text-amber-400">{goldData.karat}</p>
                    <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-100 mt-1">{goldData.name}</h2>
                    <p className={`text-5xl sm:text-6xl font-bold mt-4 text-slate-900 dark:text-slate-100`}>
                        <FormattedCurrency value={basePriceEGP} currency={currency} rates={rates} />
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">لكل جرام (ما عدا الأونصة والجنيه)</p>
                </div>
                
                <div className="p-6 sm:p-8 border-t border-slate-200 dark:border-zinc-800">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">حاسبة السعر والمصنعية</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">أدخل الوزن ونسبة المصنعية لحساب التكلفة الإجمالية</p>
                    
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="weight" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">الوزن بالجرامات</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    id="weight"
                                    value={weight}
                                    onChange={handleWeightChange}
                                    className="w-full bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-lg py-3 pr-4 pl-16 text-right text-2xl font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    placeholder="0"
                                    aria-label="الوزن بالجرامات"
                                />
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400">جرام</span>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="workmanship" className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">نسبة المصنعية (%)</label>
                             <div className="relative">
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    id="workmanship"
                                    value={workmanship}
                                    onChange={handleWorkmanshipChange}
                                    className="w-full bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-lg py-3 pr-4 pl-16 text-right text-2xl font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    placeholder="0"
                                    aria-label="نسبة المصنعية"
                                />
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400">%</span>
                            </div>
                        </div>
                    </div>
                    
                    { (numericWeight > 0 || workmanshipPercentage > 0) && (
                        <>
                            <div className="mt-6 border-t border-slate-200 dark:border-zinc-700 pt-6 space-y-3">
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>سعر الذهب ({numericWeight.toLocaleString('ar-EG')} جرام)</span>
                                    <span className="font-bold"><FormattedCurrency value={totalGoldPriceEGP} currency={currency} rates={rates} /></span>
                                </div>
                                <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
                                    <span>+ مصنعية ({workmanshipPercentage.toLocaleString('ar-EG')}%)</span>
                                    <span className="font-bold"><FormattedCurrency value={totalWorkmanshipValueEGP} currency={currency} rates={rates} /></span>
                                </div>
                            </div>
                            <div className="mt-4 pt-4 border-t border-slate-300/50 dark:border-zinc-700/50 text-center">
                                <p className="text-sm text-amber-600 dark:text-amber-500">السعر الإجمالي النهائي</p>
                                <p className="text-4xl font-bold text-slate-900 dark:text-white mt-1"><FormattedCurrency value={calculatedPriceInEGP} currency={currency} rates={rates} /></p>
                            </div>
                        </>
                    )}

                    <div ref={actionButtonsRef} className="flex justify-end items-center gap-2 mt-6 pt-6 border-t border-slate-200 dark:border-zinc-700">
                        <button
                            onClick={() => handleAction('download')}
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
                            onClick={() => handleAction('share')}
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
                </div>
                <div ref={shareFooterRef} style={{display: 'none'}} className="text-center text-xs text-slate-400 dark:text-zinc-500 p-6 sm:p-8 pt-4 mt-4 border-t border-slate-200 dark:border-zinc-800">
                    تمت المشاركة في <span ref={shareTimestampRef}></span>
                </div>
            </div>
        </div>
    );
};