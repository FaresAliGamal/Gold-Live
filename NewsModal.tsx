import React from 'react';
import { NewsArticle } from '../types';

interface NewsModalProps {
    article: NewsArticle | null;
    isOpen: boolean;
    onClose: () => void;
}

// This component is no longer used as the news reading functionality has been removed.
// The share functionality has been moved directly to the NewsCard.
export const NewsModal: React.FC<NewsModalProps> = () => {
    return null;
};
