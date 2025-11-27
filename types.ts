export enum MessageRole {
    USER = 'user',
    MODEL = 'model'
}

export interface Attachment {
    mimeType: string;
    data: string; // Base64
}

export interface Message {
    id: string;
    role: MessageRole;
    text: string;
    timestamp: Date;
    attachments?: Attachment[];
    isStreaming?: boolean;
    isError?: boolean;
}

export interface ChatSession {
    id: string;
    title: string;
    lastMessage: string;
    timestamp: Date;
}