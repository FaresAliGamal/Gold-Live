import React, { useRef, useEffect, useState } from 'react';
import { ChatMessage } from '../types';

const CloseIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const SendIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
    </svg>
);

const AttachmentIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
    </svg>
);

const TypingIndicator: React.FC = () => (
    <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
    </div>
);


interface ChatbotProps {
    isOpen: boolean;
    onClose: () => void;
    messages: ChatMessage[];
    onSendMessage: (message: string, imageFile: File | null) => void;
    isLoading: boolean;
}

export const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onClose, messages, onSendMessage, isLoading }) => {
    const [input, setInput] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(scrollToBottom, [messages, isLoading]);

    const resetInput = () => {
        setInput('');
        setImageFile(null);
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
        }
        setImagePreview(null);
        if(fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if ((input.trim() || imageFile) && !isLoading) {
            onSendMessage(input.trim(), imageFile);
            resetInput();
        }
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && file.type.startsWith('image/')) {
            setImageFile(file);
            const previewUrl = URL.createObjectURL(file);
            setImagePreview(previewUrl);
        }
    };

    if (!isOpen) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-end justify-center sm:items-end sm:justify-end bg-black/50 backdrop-blur-sm"
            aria-modal="true"
            role="dialog"
        >
            <div
                className="fixed inset-0"
                onClick={onClose}
                aria-hidden="true"
            ></div>
            <div className="relative w-full max-w-lg h-[80vh] sm:h-[550px] m-0 sm:m-6 flex flex-col bg-white dark:bg-zinc-900 rounded-t-2xl sm:rounded-2xl shadow-2xl transition-transform transform-gpu animate-fade-in-content">
                {/* Header */}
                <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-zinc-800">
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">اسأل الخبير المالي</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-full"
                        aria-label="إغلاق الدردشة"
                    >
                        <CloseIcon />
                    </button>
                </header>

                {/* Messages */}
                <div className="flex-1 p-4 overflow-y-auto space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-xs md:max-w-md p-3 rounded-lg flex flex-col gap-2 ${
                                msg.role === 'user' 
                                ? 'bg-amber-500 text-white' 
                                : 'bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-slate-200'
                            }`}>
                                {msg.imageUrl && (
                                    <img src={msg.imageUrl} alt="User upload" className="rounded-lg max-w-full h-auto" />
                                )}
                                {msg.content && <p className="whitespace-pre-wrap">{msg.content}</p>}
                                {msg.sources && msg.sources.length > 0 && (
                                    <div className="mt-2 pt-2 border-t border-slate-300 dark:border-zinc-700">
                                        <h4 className="text-xs font-bold mb-1">المصادر:</h4>
                                        <ul className="text-xs space-y-1">
                                            {msg.sources.map((source, i) => (
                                                <li key={i}>
                                                    <a href={source.uri} target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-500 line-clamp-1">
                                                        {source.title || source.uri}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                     {isLoading && (messages.length === 0 || messages[messages.length - 1]?.role === 'user') && (
                        <div className="flex justify-start">
                            <div className="max-w-xs md:max-w-md p-3 rounded-lg bg-slate-100 dark:bg-zinc-800">
                                <TypingIndicator />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Form */}
                <div className="p-4 border-t border-slate-200 dark:border-zinc-800">
                     {imagePreview && (
                        <div className="relative w-24 h-24 mb-2 p-1 border border-slate-300 dark:border-zinc-700 rounded-lg">
                            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded"/>
                            <button
                                onClick={() => resetInput()}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5"
                                aria-label="Remove image"
                            >
                                <CloseIcon />
                            </button>
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="flex items-center gap-2">
                         <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleImageSelect}
                            accept="image/*"
                            className="hidden"
                            aria-label="Attach image"
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isLoading}
                            className="p-3 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-700 rounded-full transition-colors disabled:opacity-50"
                            aria-label="إرفاق صورة"
                        >
                            <AttachmentIcon />
                        </button>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="اكتب سؤالك هنا..."
                            disabled={isLoading}
                            className="flex-1 w-full px-4 py-2 bg-slate-100 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-full focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:opacity-50"
                            aria-label="ادخل رسالتك"
                        />
                        <button
                            type="submit"
                            disabled={isLoading || (!input.trim() && !imageFile)}
                            className="p-3 bg-amber-500 text-white rounded-full hover:bg-amber-600 disabled:bg-slate-400 dark:disabled:bg-zinc-600 disabled:cursor-not-allowed transition-colors"
                            aria-label="إرسال الرسالة"
                        >
                            <SendIcon />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};