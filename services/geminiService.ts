import { GoogleGenAI, GenerateContentResponse, Chat } from "@google/genai";
import { Message, MessageRole, Attachment } from "../types";

// Helper to convert internal message format to Gemini content format
const formatHistoryForGemini = (messages: Message[]) => {
    return messages.map(msg => ({
        role: msg.role === MessageRole.USER ? 'user' : 'model',
        parts: [
            ...((msg.attachments || []).map(att => ({
                inlineData: {
                    mimeType: att.mimeType,
                    data: att.data
                }
            }))),
            { text: msg.text }
        ]
    }));
};

let chatSession: Chat | null = null;
let genAI: GoogleGenAI | null = null;

const getAI = () => {
    if (!genAI) {
        genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return genAI;
};

export const startNewChat = () => {
    const ai = getAI();
    // Using flash model for quick conversational responses
    chatSession = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: "Ты — полезный, остроумный и лаконичный помощник. Мы общаемся в интерфейсе в стиле Telegram. Эффективно используй форматирование: жирный шрифт, курсив и блоки кода. Отвечай на русском языке, поддерживай разговорный и дружелюбный тон.",
        }
    });
};

export const sendMessageStream = async (
    text: string,
    attachments: Attachment[],
    onChunk: (text: string) => void
): Promise<string> => {
    if (!chatSession) {
        startNewChat();
    }

    if (!chatSession) {
        throw new Error("Failed to initialize chat session");
    }

    // Construct the message parts
    const parts: any[] = [];
    
    // Add attachments if any
    if (attachments && attachments.length > 0) {
        attachments.forEach(att => {
            parts.push({
                inlineData: {
                    mimeType: att.mimeType,
                    data: att.data
                }
            });
        });
    }

    // Add text if present
    if (text) {
        parts.push({ text });
    }

    try {
        // According to the new SDK guidelines, sendMessageStream accepts a message object with parts
        // But for simple text, it can accept a string. For multimodal, we need the structure.
        const resultStream = await chatSession.sendMessageStream({
            message: { parts }
        });

        let fullText = "";

        for await (const chunk of resultStream) {
            // Cast to GenerateContentResponse as per guidelines
            const c = chunk as GenerateContentResponse;
            const chunkText = c.text;
            if (chunkText) {
                fullText += chunkText;
                onChunk(fullText);
            }
        }

        return fullText;

    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
};
