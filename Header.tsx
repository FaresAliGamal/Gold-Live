import React from 'react';
import { ThemeToggle } from './ThemeToggle';

const AppLogo: React.FC = () => (
    <svg className="h-20 w-20" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g clipPath="url(#clip0_8_2)">
            {/* Main Circle */}
            <circle cx="32" cy="32" r="28" stroke="#FBBF24" strokeWidth="2.5"/>
            
            {/* Green graph line with arrow */}
            <path d="M12 48L22 38L30 44L42 30L55.5 14.5" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M49 14.5H55.5V21" stroke="#10B981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>

            {/* Dollar sign with gradient */}
            <defs>
                <linearGradient id="dollarGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" style={{stopColor: '#FDE047'}} />
                    <stop offset="100%" style={{stopColor: '#FBBF24'}} />
                </linearGradient>
            </defs>
            <text x="32" y="44" fontFamily="Arial, sans-serif" fontSize="32" fontWeight="bold" fill="url(#dollarGradient)" textAnchor="middle" stroke="#A16207" strokeWidth="0.5" strokeLinejoin="round">
                $
            </text>

            {/* Gold Bars */}
            <g transform="translate(-2, 0)">
                <path d="M19 50L16 58H32L35 50H19Z" fill="#FBBF24" stroke="#A16207" strokeWidth="1" strokeLinejoin="round"/>
                <path d="M28 52L26 58" stroke="#A16207" strokeWidth="1" strokeLinejoin="round"/>
                <path d="M33 53L30 61H46L49 53H33Z" fill="#FBBF24" stroke="#A16207" strokeWidth="1" strokeLinejoin="round"/>
                <path d="M42 55L40 61" stroke="#A16207" strokeWidth="1" strokeLinejoin="round"/>
            </g>
            
            {/* Silver Coin */}
            <g transform="translate(4, -3)">
                <circle cx="48" cy="49" r="8" fill="#D1D5DB" stroke="#4B5563" strokeWidth="1"/>
                <path d="M44 51L48 47L52 51" stroke="#6B7280" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>

            {/* Decorative squares */}
            <rect x="10" y="10" width="3" height="3" fill="#FBBF24" />
            <rect x="15" y="10" width="3" height="3" fill="#FBBF24" />
            <rect x="10" y="15" width="3" height="3" fill="#FBBF24" />
        </g>
        <defs>
            <clipPath id="clip0_8_2">
                <rect width="64" height="64" fill="white"/>
            </clipPath>
        </defs>
    </svg>
);


export const Header: React.FC = () => {
    return (
        <header className="relative text-center py-8 mb-8">
            <div className="absolute top-4 left-4 sm:top-6 sm:left-6 z-10">
                <ThemeToggle />
            </div>
            <div className="flex flex-col items-center justify-center gap-2">
                <AppLogo />
                <div>
                    <h1 className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-500 tracking-wider">
                        Gold Live
                    </h1>
                    <p className="text-lg text-slate-500 dark:text-slate-400 mt-2">أسعار الذهب والفضة لحظة بلحظة</p>
                </div>
            </div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/3 h-px bg-gradient-to-r from-transparent via-amber-400/50 dark:via-zinc-900 to-transparent"></div>
        </header>
    );
};