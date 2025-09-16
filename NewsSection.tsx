import React, { useState, useRef } from 'react';
import { NewsArticle } from '../types';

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
        <g clipPath="url(#clip0_8_2_share)">
            <circle cx="32" cy="32" r="28" stroke="#FBBF24" strokeWidth="2.5"/>
            <path d="M12 48L22 38L30 44L42 30L55.5 14.5" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M49 14.5H55.5V21" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            <defs>
                <linearGradient id="dollarGradientShare" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#FDE047'}} />
                    <stop offset="100%" style={{stopColor: '#FBBF24'}} />
                </linearGradient>
            </defs>
            <text x="32" y="44" fontFamily="Arial, sans-serif" fontSize="32" fontWeight="bold" fill="url(#dollarGradientShare)" textAnchor="middle" stroke="#A16207" strokeWidth="0.5" strokeLinejoin="round">$</text>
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
            <clipPath id="clip0_8_2_share">
                <rect width="64" height="64" fill="white"/>
            </clipPath>
        </defs>
    </svg>
);


interface NewsCardProps {
    article: NewsArticle;
}

const NewsCard: React.FC<NewsCardProps> = ({ article }) => {
    const [isShared, setIsShared] = useState(false);
    const [isDownloaded, setIsDownloaded] = useState(false);
    const [generatingAction, setGeneratingAction] = useState<'share' | 'download' | null>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const buttonContainerRef = useRef<HTMLDivElement>(null);
    const shareHeaderRef = useRef<HTMLDivElement>(null);
    const shareFooterRef = useRef<HTMLDivElement>(null);
    const shareTimestampRef = useRef<HTMLSpanElement>(null);
    const sourceBackgroundRef = useRef<HTMLDivElement>(null);
    const sourceTextRef = useRef<HTMLSpanElement>(null);

    const generateImage = async (elements: { [key: string]: HTMLElement }) => {
        elements.timestamp.innerText = new Date().toLocaleString('ar-EG', {
            year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        elements.buttonContainer.style.display = 'none';
        elements.header.style.display = 'flex';
        elements.footer.style.display = 'block';

        const isDarkMode = document.documentElement.classList.contains('dark');
        const originalStyles = {
            backgroundColor: elements.card.style.backgroundColor,
            backdropFilter: elements.card.style.backdropFilter,
            boxShadow: elements.card.style.boxShadow,
            sourceBackgroundTransform: elements.sourceBackground.style.transform,
        };
        
        elements.sourceBackground.style.transform = 'translateY(4px)';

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
            elements.buttonContainer.style.display = 'flex';
            elements.header.style.display = 'none';
            elements.footer.style.display = 'none';
            elements.sourceBackground.style.transform = originalStyles.sourceBackgroundTransform;
        }
    };

    const handleAction = async (actionType: 'share' | 'download') => {
        if (generatingAction || !cardRef.current || !buttonContainerRef.current || !shareHeaderRef.current || !shareFooterRef.current || !shareTimestampRef.current || !sourceBackgroundRef.current) return;

        setGeneratingAction(actionType);

        try {
            const elements = {
                card: cardRef.current,
                buttonContainer: buttonContainerRef.current,
                header: shareHeaderRef.current,
                footer: shareFooterRef.current,
                timestamp: shareTimestampRef.current,
                sourceBackground: sourceBackgroundRef.current,
            };

            const blob = await generateImage(elements);
            if (!blob) {
                alert('فشل في إنشاء الصورة.');
                return;
            }

            if (actionType === 'share') {
                const file = new File([blob], `gold-live-news.png`, { type: 'image/png' });
                const shareData = { files: [file], title: article.title, text: article.snippet };
                if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                    await navigator.share(shareData).catch(err => console.log('Share cancelled', err));
                } else {
                    alert('المشاركة غير مدعومة في هذا المتصفح. يمكنك استخدام زر التنزيل لحفظ الصورة.');
                }
            } else if (actionType === 'download') {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = 'gold-live-news.png';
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


    return (
        <div
            ref={cardRef}
            className="text-right w-full bg-white/70 dark:bg-zinc-900 backdrop-blur-sm rounded-2xl p-6 shadow-xl dark:shadow-black/30 transition-all duration-300"
            aria-label={`خبر: ${article.title}`}
        >
            {/* Share-only Header (hidden by default) */}
            <div ref={shareHeaderRef} style={{display: 'none'}} className="flex items-center gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-zinc-800">
                <AppLogo className="h-10 w-10" />
                <div>
                    <h1 className="text-lg font-black text-amber-500">
                        Gold Live
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        الأخبار لحظة بلحظة
                    </p>
                </div>
            </div>

            {/* Regular Content */}
             <div className="mb-3">
                <div className="relative inline-block">
                    <div ref={sourceBackgroundRef} className="absolute inset-0 bg-slate-200 dark:bg-zinc-800 rounded-full"></div>
                    <span ref={sourceTextRef} className="relative text-xs font-semibold text-slate-600 dark:text-zinc-400 py-1 px-2.5 whitespace-nowrap">{article.source}</span>
                </div>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">{article.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{article.snippet}</p>
            
            <div ref={buttonContainerRef} className="flex justify-end items-center gap-2 mt-4">
                <button
                    onClick={() => handleAction('download')}
                    disabled={generatingAction !== null}
                    className={`flex items-center gap-2 text-xs font-bold py-2 px-3 rounded-lg transition-all duration-300 disabled:opacity-70 disabled:cursor-wait ${
                        isDownloaded 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400' 
                        : 'bg-slate-200 text-slate-700 dark:bg-zinc-800 dark:text-zinc-300 hover:bg-slate-300/70 dark:hover:bg-zinc-700/70'
                    }`}
                    aria-label="تنزيل الخبر"
                >
                    {generatingAction === 'download' ? (
                        <><span>جاري...</span><SpinnerIcon /></>
                    ) : isDownloaded ? (
                        <><span>تم التحميل!</span><CheckIcon /></>
                    ) : (
                        <><span>تنزيل</span><DownloadIcon /></>
                    )}
                </button>
                <button
                    onClick={() => handleAction('share')}
                    disabled={generatingAction !== null}
                    className={`flex items-center gap-2 text-xs font-bold py-2 px-3 rounded-lg transition-all duration-300 disabled:opacity-70 disabled:cursor-wait ${
                        isShared 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-400' 
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-500 hover:bg-amber-500/20'
                    }`}
                    aria-label="مشاركة الخبر"
                >
                    {generatingAction === 'share' ? (
                        <><span>جاري...</span><SpinnerIcon /></>
                    ) : isShared ? (
                        <><span>تمت المشاركة!</span><CheckIcon /></>
                    ) : (
                        <><span>مشاركة</span><ShareIcon /></>
                    )}
                </button>
            </div>

            {/* Share-only Footer (hidden by default) */}
            <div ref={shareFooterRef} style={{display: 'none'}} className="text-center text-xs text-slate-400 dark:text-zinc-500 pt-4 mt-4 border-t border-slate-200 dark:border-zinc-800">
                تمت المشاركة في <span ref={shareTimestampRef}></span>
            </div>
        </div>
    );
};


interface NewsSectionProps {
    articles: NewsArticle[];
    isLoading: boolean;
    status: { type: 'info' | 'error', message: string } | null;
    lastUpdated: string;
    onRefresh: () => void;
}


export const NewsSection: React.FC<NewsSectionProps> = ({ articles, isLoading, status, lastUpdated, onRefresh }) => {
    return (
        <div>
            <div className="relative text-center mb-8">
                <h2 id="news-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">أخبار السوق</h2>
                <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
            </div>
            {lastUpdated && (
                 <div className="flex justify-center items-center gap-4 text-sm mb-6">
                    <p className="text-center text-slate-500 dark:text-slate-500" dir="ltr">{lastUpdated ? `آخر تحديث: ${lastUpdated}` : ''}</p>
                    <button
                        onClick={onRefresh}
                        disabled={isLoading}
                        className="flex items-center gap-2 text-amber-500 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-md p-1 font-semibold"
                        aria-label="تحديث الأخبار"
                    >
                         <svg 
                            xmlns="http://www.w3.org/2000/svg" 
                            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} 
                            viewBox="0 0 20 20" 
                            fill="currentColor"
                        >
                            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 110 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.885-.666A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566z" clipRule="evenodd" />
                        </svg>
                        <span>{isLoading ? '...' : 'تحديث'}</span>
                    </button>
                </div>
            )}

            {isLoading && articles.length === 0 && (
                 <div className="flex justify-center items-center h-64">
                    <div className="flex flex-col items-center justify-center gap-4">
                        <svg className="animate-spin h-10 w-10 text-amber-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <p className="text-amber-500 text-lg">جاري جلب آخر الأخبار...</p>
                    </div>
                </div>
            )}

            {status && (
                <div className={`text-center p-3 rounded-lg my-4 max-w-md mx-auto text-sm
                    ${status.type === 'error' 
                        ? 'text-red-800 bg-red-100 dark:text-red-300 dark:bg-red-900/20 border border-red-500/30'
                        : 'text-slate-700 bg-slate-200 dark:text-slate-300 dark:bg-zinc-800 border border-slate-300/50 dark:border-zinc-700/50'
                    }
                `}>
                    <p>{status.message}</p>
                    {status.type === 'error' && (
                        <button onClick={onRefresh} className="mt-3 bg-amber-500 text-slate-900 font-bold py-1.5 px-3 rounded-lg hover:bg-amber-400 transition-colors text-xs">
                            إعادة المحاولة
                        </button>
                    )}
                </div>
            )}
            
            {!isLoading && !status && articles.length === 0 && (
                 <div className="text-center text-slate-500 bg-slate-100 dark:text-slate-400 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800/80 p-4 rounded-lg mt-4 max-w-md mx-auto">
                    <p>لم يتم العثور على أخبار حالياً.</p>
                </div>
            )}

            <div className="flex flex-col gap-6 max-w-2xl mx-auto">
                {articles.map((article, index) => (
                    <NewsCard key={index} article={article} />
                ))}
            </div>
        </div>
    );
};