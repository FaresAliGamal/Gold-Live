import React from 'react';

export type Section = 'gold' | 'silver' | 'currencies' | 'stocks' | 'news';

interface SectionNavigatorProps {
    activeSection: Section;
    onSectionChange: (section: Section) => void;
    availableSections: {
        gold: boolean;
        silver: boolean;
        currencies: boolean;
        stocks: boolean;
        news: boolean;
    };
}

const sectionMap: { key: Section, label: string }[] = [
    { key: 'gold', label: 'الذهب' },
    { key: 'silver', label: 'الفضة' },
    { key: 'currencies', label: 'العملات' },
    { key: 'stocks', label: 'اسهم عالمية' },
    { key: 'news', label: 'الأخبار' },
];

export const SectionNavigator: React.FC<SectionNavigatorProps> = ({
    activeSection,
    onSectionChange,
    availableSections,
}) => {
    return (
        <div
            className="flex justify-center items-center bg-slate-200 dark:bg-zinc-900 rounded-xl p-1.5 max-w-md mx-auto mt-8"
            role="tablist"
            aria-label="Sections"
        >
            {sectionMap.map(({ key, label }) => {
                const isActive = activeSection === key;
                const isAvailable = availableSections[key];

                const activeClasses = `bg-amber-500 text-zinc-900 shadow font-bold`;
                const inactiveClasses = `text-slate-500 dark:text-zinc-400`;
                const disabledClasses = `text-slate-400 dark:text-zinc-600 cursor-not-allowed opacity-50`;

                return (
                    <button
                        key={key}
                        onClick={() => isAvailable && onSectionChange(key)}
                        disabled={!isAvailable}
                        className={`
                            w-full text-center py-2.5 px-4 rounded-lg
                            transition-all duration-300
                            focus:outline-none focus:ring-2
                            focus:ring-amber-500 focus:ring-offset-2
                            focus:ring-offset-slate-200 dark:focus:ring-offset-zinc-950
                            ${isAvailable ? (isActive ? activeClasses : inactiveClasses) : disabledClasses}
                        `}
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`${key}-section`}
                        tabIndex={isActive ? 0 : -1}
                    >
                        {label}
                    </button>
                );
            })}
        </div>
    );
};