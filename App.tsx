import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatArea } from './components/ChatArea';
import { Message, MessageRole } from './types';
import { generateId } from './utils/helpers';

const App = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeChatId, setActiveChatId] = useState('gemini');

    // Initial message for Gemini chat
    const initialGeminiMessage: Message = {
        id: generateId(),
        role: MessageRole.MODEL,
        text: "Привет! Я Gemini. Чем я могу помочь?",
        timestamp: new Date()
    };

    const [chatHistories, setChatHistories] = useState<Record<string, Message[]>>({
        'gemini': [initialGeminiMessage],
        'saved': []
    });

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const handleUpdateMessages = (chatId: string, updateFn: (prev: Message[]) => Message[]) => {
        setChatHistories(prev => ({
            ...prev,
            [chatId]: updateFn(prev[chatId] || [])
        }));
    };

    return (
        <div className="flex h-screen w-full overflow-hidden bg-[#0e1621]">
            <Sidebar 
                isOpen={isSidebarOpen} 
                toggleSidebar={toggleSidebar} 
                activeChatId={activeChatId}
                setActiveChatId={setActiveChatId}
            />
            
            {/* Overlay for mobile when sidebar is open */}
            {isSidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            <ChatArea 
                toggleSidebar={toggleSidebar} 
                activeChatId={activeChatId}
                messages={chatHistories[activeChatId] || []}
                onUpdateMessages={handleUpdateMessages}
            />
        </div>
    );
};

export default App;
