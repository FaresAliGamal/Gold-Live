import React, { useState, useLayoutEffect, useRef } from 'react';

// Define the structure for each step of the tour
export interface TourStep {
    selector: string;
    title: string;
    content: string;
    position?: 'top' | 'bottom' | 'left' | 'right';
}

interface OnboardingTourProps {
    steps: TourStep[];
    isOpen: boolean;
    onClose: () => void;
}

// Icons for navigation
const ArrowLeftIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" /></svg>;
const ArrowRightIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" /></svg>;

export const OnboardingTour: React.FC<OnboardingTourProps> = ({ steps, isOpen, onClose }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [style, setStyle] = useState<{ tooltip: React.CSSProperties; spotlight: React.CSSProperties }>({
        tooltip: { opacity: 0 },
        spotlight: {},
    });
    const tooltipRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        if (!isOpen || !tooltipRef.current) return;

        const updatePosition = () => {
            const step = steps[currentStep];
            const targetElement = document.querySelector<HTMLElement>(step.selector);
            const targetRect = targetElement?.getBoundingClientRect();
            const tooltipEl = tooltipRef.current;
            
            const newSpotlightStyle: React.CSSProperties = {};
            if (targetRect) {
                newSpotlightStyle.clipPath = `path(evenodd, 'M0 0 H ${window.innerWidth} V ${window.innerHeight} H 0 Z M ${targetRect.x - 8} ${targetRect.y - 8} H ${targetRect.x + targetRect.width + 8} V ${targetRect.y + targetRect.height + 8} H ${targetRect.x - 8} Z')`;
            }

            const newTooltipStyle: React.CSSProperties = {
                position: 'fixed',
                transition: 'all 0.3s ease-in-out',
                opacity: 1,
                zIndex: 10001, // Ensure tooltip is on top
            };

            if (targetRect && tooltipEl) {
                const position = step.position || 'bottom';
                const { offsetHeight: tooltipHeight, offsetWidth: tooltipWidth } = tooltipEl;
                const gap = 15;

                let top: number;
                let left: number;
                
                switch (position) {
                    case 'top':
                        top = targetRect.top - tooltipHeight - gap;
                        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
                        break;
                    case 'bottom':
                        top = targetRect.bottom + gap;
                        left = targetRect.left + targetRect.width / 2 - tooltipWidth / 2;
                        break;
                    case 'left':
                        top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
                        left = targetRect.left - tooltipWidth - gap;
                        break;
                    case 'right':
                    default:
                        top = targetRect.top + targetRect.height / 2 - tooltipHeight / 2;
                        left = targetRect.right + gap;
                        break;
                }
                
                // Viewport boundary adjustments
                if (left < 10) left = 10;
                if (left + tooltipWidth > window.innerWidth - 10) {
                    left = window.innerWidth - tooltipWidth - 10;
                }
                if (top < 10) top = 10;
                if (top + tooltipHeight > window.innerHeight - 10) {
                    top = window.innerHeight - tooltipHeight - 10;
                }

                newTooltipStyle.top = `${top}px`;
                newTooltipStyle.left = `${left}px`;

            } else { // Center for the initial welcome step or if target not found
                newTooltipStyle.top = '50%';
                newTooltipStyle.left = '50%';
                newTooltipStyle.transform = 'translate(-50%, -50%)';
            }

            setStyle({ tooltip: newTooltipStyle, spotlight: newSpotlightStyle });
        };

        updatePosition();

        window.addEventListener('resize', updatePosition);
        return () => window.removeEventListener('resize', updatePosition);
    }, [currentStep, isOpen, steps]);

    if (!isOpen) {
        return null;
    }

    const handleClose = () => {
        setStyle(s => ({...s, tooltip: {...s.tooltip, opacity: 0}}));
        setTimeout(onClose, 300); // Wait for fade-out animation
    }

    const goToNext = () => {
        setStyle(s => ({ ...s, tooltip: { ...s.tooltip, opacity: 0 } }));
        setTimeout(() => {
             if (currentStep < steps.length - 1) {
                setCurrentStep(currentStep + 1);
            } else {
                handleClose();
            }
        }, 300);
    };

    const goToPrev = () => {
        setStyle(s => ({ ...s, tooltip: { ...s.tooltip, opacity: 0 } }));
        setTimeout(() => {
            if (currentStep > 0) {
                setCurrentStep(currentStep - 1);
            }
        }, 300);
    };

    const step = steps[currentStep];

    return (
        <div className="fixed inset-0 z-50 animate-fade-in-content" aria-modal="true" role="dialog">
            {/* Spotlight effect */}
            <div
                className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-all duration-300 ease-in-out"
                style={style.spotlight}
            ></div>
            
            {/* Tooltip Content */}
            <div
                ref={tooltipRef}
                style={style.tooltip}
                className="w-[90vw] max-w-xs bg-white dark:bg-zinc-800 rounded-lg shadow-2xl p-5 text-slate-800 dark:text-slate-200"
            >
                <h3 className="text-lg font-bold mb-2 text-amber-500">{step.title}</h3>
                <p className="text-sm leading-relaxed">{step.content}</p>

                {/* Navigation */}
                <div className="flex justify-between items-center mt-5">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                        {currentStep + 1} / {steps.length}
                    </span>
                    <div className="flex gap-2">
                         <button onClick={handleClose} className="text-sm font-bold py-2 px-4 rounded-lg bg-slate-200/80 dark:bg-zinc-700/80 hover:bg-slate-300 dark:hover:bg-zinc-600 transition-colors">
                            تخطي
                        </button>
                        {currentStep > 0 && (
                             <button onClick={goToPrev} className="p-2.5 rounded-lg bg-slate-200/80 dark:bg-zinc-700/80 hover:bg-slate-300 dark:hover:bg-zinc-600 transition-colors">
                                <ArrowRightIcon />
                            </button>
                        )}
                        <button onClick={goToNext} className="flex items-center gap-2 text-sm font-bold py-2 px-4 rounded-lg bg-amber-500 text-zinc-900 hover:bg-amber-400 transition-colors">
                            <span>{currentStep === steps.length - 1 ? 'إنهاء' : 'التالي'}</span>
                            {currentStep < steps.length - 1 && <ArrowLeftIcon />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
