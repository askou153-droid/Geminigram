import React from 'react';
import { Message, MessageRole } from '../types';
import { formatTime } from '../utils/helpers';
import { CheckIcon, DoubleCheckIcon } from './Icons';

interface MessageBubbleProps {
    message: Message;
}

const CodeBlock = ({ code }: { code: string }) => (
    <div className="bg-black/20 rounded md:p-3 p-2 my-2 font-mono text-xs md:text-sm overflow-x-auto whitespace-pre border border-white/10">
        {code}
    </div>
);

const FormattedText = ({ text }: { text: string }) => {
    // Very basic markdown parser for code blocks
    const parts = text.split(/(```[\s\S]*?```)/g);
    
    return (
        <span className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">
            {parts.map((part, index) => {
                if (part.startsWith('```') && part.endsWith('```')) {
                    const code = part.slice(3, -3).trim(); // Remove backticks
                    return <CodeBlock key={index} code={code} />;
                }
                // Convert **text** to bold
                const boldParts = part.split(/(\*\*.*?\*\*)/g);
                return (
                    <span key={index}>
                        {boldParts.map((subPart, i) => {
                            if (subPart.startsWith('**') && subPart.endsWith('**')) {
                                return <strong key={i} className="font-semibold text-white">{subPart.slice(2, -2)}</strong>;
                            }
                            return subPart;
                        })}
                    </span>
                );
            })}
        </span>
    );
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
    const isUser = message.role === MessageRole.USER;
    
    // Telegram-like styling
    const bubbleClass = isUser 
        ? "bg-tg-blue text-white rounded-t-2xl rounded-bl-2xl rounded-br-sm ml-auto max-w-[85%] md:max-w-[70%]"
        : "bg-tg-messageIn text-white rounded-t-2xl rounded-br-2xl rounded-bl-sm mr-auto max-w-[85%] md:max-w-[70%]";

    return (
        <div className={`flex w-full mb-2 animate-slide-up group ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`relative px-4 py-2 shadow-sm ${bubbleClass} min-w-[120px]`}>
                
                {/* User Name (Optional, good for group chat feel) */}
                {!isUser && (
                    <div className="text-tg-blue text-sm font-medium mb-1 cursor-pointer hover:underline">
                        Gemini
                    </div>
                )}

                {/* Attachments */}
                {message.attachments && message.attachments.length > 0 && (
                    <div className="mb-2">
                        {message.attachments.map((att, idx) => (
                            att.mimeType.startsWith('image/') && (
                                <img 
                                    key={idx} 
                                    src={`data:${att.mimeType};base64,${att.data}`} 
                                    alt="Attachment" 
                                    className="rounded-lg max-h-64 object-cover w-full border border-white/10"
                                />
                            )
                        ))}
                    </div>
                )}

                {/* Message Content */}
                <div className="pb-4"> {/* Padding bottom for timestamp overlay */}
                    <FormattedText text={message.text} />
                </div>

                {/* Timestamp & Status */}
                <div className="absolute bottom-1 right-2 flex items-center space-x-1 text-xs text-gray-300/70 select-none">
                    <span>{formatTime(message.timestamp)}</span>
                    {isUser && (
                        <span className="ml-1 text-green-300">
                             <DoubleCheckIcon className="w-4 h-4" />
                        </span>
                    )}
                </div>
            </div>
        </div>
    );
};