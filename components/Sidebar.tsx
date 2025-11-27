import React from 'react';
import { SearchIcon, MenuIcon, BotIcon, BookmarkIcon } from './Icons';
import { ChatSession } from '../types';

interface SidebarProps {
    isOpen: boolean;
    toggleSidebar: () => void;
    activeChatId: string;
    setActiveChatId: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, toggleSidebar, activeChatId, setActiveChatId }) => {
    const chats = [
        { 
            id: 'gemini', 
            title: 'Gemini Flash', 
            lastMessage: 'Привет! Чем могу помочь?', 
            timestamp: new Date(),
            type: 'bot'
        },
        { 
            id: 'saved', 
            title: 'Избранное', 
            lastMessage: 'Сохраняйте заметки здесь...', 
            timestamp: new Date(Date.now() - 86400000),
            type: 'saved'
        },
    ];

    const handleChatSelect = (id: string) => {
        setActiveChatId(id);
        if (window.innerWidth < 768) {
            toggleSidebar();
        }
    };

    return (
        <div className={`
            fixed inset-y-0 left-0 z-30 w-80 bg-tg-sidebar border-r border-black/20 transform transition-transform duration-300 ease-in-out
            ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            md:relative md:translate-x-0 flex flex-col
        `}>
            {/* Header */}
            <div className="h-14 flex items-center px-4 space-x-4 bg-tg-sidebar shrink-0">
                <button onClick={toggleSidebar} className="md:hidden text-tg-textSecondary hover:text-white">
                    <MenuIcon className="w-6 h-6" />
                </button>
                <div className="relative flex-1">
                    <input 
                        type="text" 
                        placeholder="Поиск" 
                        className="w-full bg-[#242f3d] text-sm text-white rounded-full py-2 pl-10 pr-4 focus:outline-none focus:bg-[#242f3d] placeholder-tg-textSecondary transition-colors border border-transparent focus:border-tg-blue/50"
                    />
                    <SearchIcon className="absolute left-3 top-2.5 w-4 h-4 text-tg-textSecondary" />
                </div>
            </div>

            {/* Chat List */}
            <div className="flex-1 overflow-y-auto">
                {chats.map((chat) => (
                    <div 
                        key={chat.id} 
                        onClick={() => handleChatSelect(chat.id)}
                        className={`flex items-center p-2.5 mx-2 rounded-lg cursor-pointer transition-colors ${chat.id === activeChatId ? 'bg-tg-active' : 'hover:bg-tg-hover'}`}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white shrink-0 ${chat.type === 'saved' ? 'bg-blue-400' : 'bg-gradient-to-br from-blue-400 to-blue-600'}`}>
                            {chat.type === 'bot' ? <BotIcon className="w-6 h-6" /> : <BookmarkIcon className="w-6 h-6" />}
                        </div>
                        <div className="ml-3 flex-1 overflow-hidden border-b border-black/10 pb-2">
                            <div className="flex justify-between items-baseline">
                                <h3 className="text-white font-medium truncate">{chat.title}</h3>
                                <span className="text-xs text-tg-textSecondary">
                                    {chat.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </span>
                            </div>
                            <p className="text-tg-textSecondary text-sm truncate mt-0.5">
                                <span className="text-blue-300">{chat.id === activeChatId ? '' : ''}</span>
                                {chat.lastMessage}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
            
            {/* Version / Settings footer */}
            <div className="p-4 text-xs text-tg-textSecondary text-center border-t border-white/5">
                Gemigram v1.0 • Gemini 2.5 Flash
            </div>
        </div>
    );
};
