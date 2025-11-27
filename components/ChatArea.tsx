import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Message, MessageRole, Attachment } from '../types';
import { sendMessageStream, startNewChat } from '../services/geminiService';
import { MessageBubble } from './MessageBubble';
import { PaperclipIcon, SendIcon, BotIcon, MenuIcon, XIcon, BookmarkIcon } from './Icons';
import { generateId, fileToBase64 } from '../utils/helpers';

interface ChatAreaProps {
    toggleSidebar: () => void;
    activeChatId: string;
    messages: Message[];
    onUpdateMessages: (chatId: string, updateFn: (prev: Message[]) => Message[]) => void;
}

export const ChatArea: React.FC<ChatAreaProps> = ({ toggleSidebar, activeChatId, messages, onUpdateMessages }) => {
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Initialize Chat
    useEffect(() => {
        // Initialize the Gemini chat session whenever we switch to the gemini chat
        if (activeChatId === 'gemini') {
            startNewChat();
        }
    }, [activeChatId]);

    // Auto-scroll to bottom
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, activeChatId]);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
        }
    }, [inputValue]);

    const handleSendMessage = useCallback(async () => {
        if ((!inputValue.trim() && attachments.length === 0) || isLoading) return;

        const userMsgText = inputValue;
        const userAttachments = [...attachments];
        const currentChatId = activeChatId;

        // Reset input immediately
        setInputValue('');
        setAttachments([]);
        if (textareaRef.current) textareaRef.current.style.height = 'auto';

        // 1. Add User Message
        const userMsg: Message = {
            id: generateId(),
            role: MessageRole.USER,
            text: userMsgText,
            timestamp: new Date(),
            attachments: userAttachments
        };
        
        onUpdateMessages(currentChatId, prev => [...prev, userMsg]);

        // If this is Saved Messages, we just store it and stop.
        if (currentChatId === 'saved') {
            return;
        }

        // 2. Gemini Logic
        const botMsgId = generateId();
        const botMsgPlaceholder: Message = {
            id: botMsgId,
            role: MessageRole.MODEL,
            text: '',
            timestamp: new Date(),
            isStreaming: true
        };
        
        onUpdateMessages(currentChatId, prev => [...prev, botMsgPlaceholder]);
        setIsLoading(true);

        try {
            await sendMessageStream(
                userMsgText, 
                userAttachments, 
                (accumulatedText) => {
                    onUpdateMessages(currentChatId, prev => prev.map(msg => 
                        msg.id === botMsgId 
                            ? { ...msg, text: accumulatedText }
                            : msg
                    ));
                }
            );
        } catch (error) {
            onUpdateMessages(currentChatId, prev => prev.map(msg => 
                msg.id === botMsgId 
                    ? { ...msg, text: "Извините, произошла ошибка. Попробуйте еще раз.", isError: true }
                    : msg
            ));
        } finally {
            setIsLoading(false);
            onUpdateMessages(currentChatId, prev => prev.map(msg => 
                msg.id === botMsgId 
                    ? { ...msg, isStreaming: false }
                    : msg
            ));
        }
    }, [inputValue, attachments, isLoading, activeChatId, onUpdateMessages]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            try {
                const base64 = await fileToBase64(file);
                const newAttachment: Attachment = {
                    mimeType: file.type,
                    data: base64
                };
                setAttachments(prev => [...prev, newAttachment]);
            } catch (err) {
                console.error("File upload failed", err);
            }
            // Reset input
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const isSavedChat = activeChatId === 'saved';

    return (
        <div className="flex-1 flex flex-col h-full bg-tg-bg relative overflow-hidden bg-[url('https://web.telegram.org/img/bg_0.png')] bg-repeat">
            {/* Header */}
            <div className="h-14 bg-tg-bg border-b border-black/20 flex items-center px-4 justify-between shrink-0 z-20 shadow-sm">
                <div className="flex items-center">
                    <button onClick={toggleSidebar} className="md:hidden mr-4 text-tg-textSecondary">
                        <MenuIcon className="w-6 h-6" />
                    </button>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                             <h2 className="font-semibold text-white text-md">
                                {isSavedChat ? 'Избранное' : 'Gemini Flash'}
                             </h2>
                             {!isSavedChat && <div className="bg-blue-500/20 text-blue-400 text-[10px] px-1.5 rounded font-bold uppercase tracking-wider">Бот</div>}
                        </div>
                        <span className="text-xs text-tg-textSecondary">
                            {isSavedChat ? 'личное хранилище' : (isLoading ? 'печатает...' : 'бот')}
                        </span>
                    </div>
                </div>
                <div className="text-tg-textSecondary">
                   {isSavedChat ? <BookmarkIcon className="w-6 h-6 opacity-50" /> : <BotIcon className="w-6 h-6 opacity-50" />}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-2 md:p-4 pb-2">
                <div className="max-w-[800px] mx-auto h-full flex flex-col">
                    <div className="flex-1" /> {/* Spacer to push messages down if few */}
                    {messages.map(msg => (
                        <MessageBubble key={msg.id} message={msg} />
                    ))}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="bg-tg-bg p-2 md:p-4 z-20">
                <div className="max-w-[800px] mx-auto relative flex flex-col bg-tg-input rounded-2xl shadow-lg border border-black/10">
                    
                    {/* Attachment Previews */}
                    {attachments.length > 0 && (
                        <div className="flex p-2 gap-2 overflow-x-auto border-b border-white/5">
                            {attachments.map((att, i) => (
                                <div key={i} className="relative w-16 h-16 shrink-0 group">
                                    <img src={`data:${att.mimeType};base64,${att.data}`} className="w-full h-full object-cover rounded-lg" alt="preview" />
                                    <button 
                                        onClick={() => removeAttachment(i)}
                                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 shadow-md opacity-80 hover:opacity-100"
                                    >
                                        <XIcon className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex items-end p-2">
                        {/* Attach Button */}
                        <button 
                            className="p-3 text-tg-textSecondary hover:text-tg-blue transition-colors shrink-0"
                            onClick={() => fileInputRef.current?.click()}
                            title="Прикрепить файл"
                        >
                            <PaperclipIcon className="w-6 h-6" />
                        </button>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileSelect}
                        />

                        {/* Text Input */}
                        <textarea
                            ref={textareaRef}
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Сообщение..."
                            className="flex-1 bg-transparent text-white placeholder-tg-textSecondary resize-none py-3 px-2 max-h-[120px] focus:outline-none custom-scrollbar"
                            rows={1}
                        />

                        {/* Send Button */}
                        <button 
                            onClick={handleSendMessage}
                            disabled={isLoading || (!inputValue.trim() && attachments.length === 0)}
                            className={`p-3 rounded-full transition-all duration-200 shrink-0 ${
                                (inputValue.trim() || attachments.length > 0)
                                    ? 'text-tg-blue bg-blue-500/10 hover:bg-blue-500/20 rotate-0 scale-100' 
                                    : 'text-tg-textSecondary opacity-50 scale-90'
                            }`}
                        >
                            <SendIcon className="w-6 h-6 fill-current" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
