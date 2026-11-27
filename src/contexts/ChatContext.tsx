
/* eslint-disable react-refresh/only-export-components */

import {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
    useCallback,
    useRef,
    type ReactNode,
} from "react";

import { useDocuments } from "./DocumentContext";

import type {
    ChatSession,
    Message,
} from "../types/chat";

import {
    loadChats,
    saveChats,
} from "../utils/chatStorage";

interface ChatContextType {
    chats: ChatSession[];
    currentChat: ChatSession | null;
    messages: Message[];
    currentChatId: string | null;

    getChatsForDocument: (documentId: string) => ChatSession[];
    openDocument: (documentId: string) => void;
    newChat: (documentId: string) => void;
    selectChat: (chatId: string) => void;
    deleteChat: (chatId: string) => void;
    addMessage: (chatId: string, message: Message) => void;
    updateTitle: (chatId: string, title: string) => void;
}

const ChatContext = createContext<ChatContextType | null>(null);

interface Props {
    children: ReactNode;
}

function createChat(documentId: string): ChatSession {
    const now = new Date().toISOString();

    return {
        id: crypto.randomUUID(),
        documentId,
        title: "New Chat",
        messages: [],
        createdAt: now,
        updatedAt: now,
    };
}

export function ChatProvider({ children }: Props) {
    const { selectedDocument } = useDocuments();

    const [chats, setChats] = useState<ChatSession[]>(
        () => loadChats() ?? []
    );

    const [currentChatId, setCurrentChatId] =
        useState<string | null>(null);

    // Keep the latest committed chats available to stable callbacks.
    const chatsRef = useRef(chats);

    useEffect(() => {
        chatsRef.current = chats;
    }, [chats]);

    // Persist conversations.
    useEffect(() => {
        saveChats(chats);
    }, [chats]);

    const currentChat = useMemo(
        () => chats.find((chat) => chat.id === currentChatId) ?? null,
        [chats, currentChatId]
    );

    const getChatsForDocument = useCallback(
        (documentId: string): ChatSession[] => {
            return chatsRef.current
                .filter((chat) => chat.documentId === documentId)
                .sort(
                    (a, b) =>
                        new Date(b.updatedAt).getTime() -
                        new Date(a.updatedAt).getTime()
                );
        },
        []
    );

    const openDocument = useCallback(
        (documentId: string) => {
            const documentChats = getChatsForDocument(documentId);

            if (documentChats.length === 0) {
                const chat = createChat(documentId);

                setChats((previous) => [...previous, chat]);
                setCurrentChatId(chat.id);

                return;
            }

            setCurrentChatId(documentChats[0].id);
        },
        [getChatsForDocument]
    );

    // Synchronize document selection with its conversation.
    // requestAnimationFrame avoids cascading state updates in the effect.
    useEffect(() => {
        const documentId = selectedDocument?.id;

        if (!documentId) return;

        const frame = window.requestAnimationFrame(() => {
            openDocument(documentId);
        });

        return () => {
            window.cancelAnimationFrame(frame);
        };
    }, [selectedDocument?.id, openDocument]);

    const newChat = useCallback((documentId: string) => {
        const existingEmpty = chatsRef.current.find(
            (chat) =>
                chat.documentId === documentId &&
                chat.messages.length === 0
        );

        if (existingEmpty) {
            setCurrentChatId(existingEmpty.id);
            return;
        }

        const chat = createChat(documentId);

        setChats((previous) => [...previous, chat]);
        setCurrentChatId(chat.id);
    }, []);

    const selectChat = useCallback((chatId: string) => {
        setCurrentChatId(chatId);
    }, []);

    const deleteChat = useCallback(
        (id: string) => {
            const deleted = chatsRef.current.find(
                (chat) => chat.id === id
            );

            if (!deleted) return;

            const remaining = chatsRef.current.filter(
                (chat) => chat.id !== id
            );

            setChats(remaining);

            if (currentChatId !== id) return;

            const documentChats = remaining
                .filter(
                    (chat) => chat.documentId === deleted.documentId
                )
                .sort(
                    (a, b) =>
                        new Date(b.updatedAt).getTime() -
                        new Date(a.updatedAt).getTime()
                );

            if (documentChats.length > 0) {
                setCurrentChatId(documentChats[0].id);
            } else {
                const chat = createChat(deleted.documentId);

                setChats((previous) => [...previous, chat]);
                setCurrentChatId(chat.id);
            }
        },
        [currentChatId]
    );

    const addMessage = useCallback(
        (chatId: string, message: Message) => {
            const now = new Date().toISOString();

            setChats((previous) =>
                previous.map((chat) =>
                    chat.id === chatId
                        ? {
                              ...chat,
                              updatedAt: now,
                              messages: [...chat.messages, message],
                          }
                        : chat
                )
            );
        },
        []
    );

    const updateTitle = useCallback(
        (chatId: string, title: string) => {
            setChats((previous) =>
                previous.map((chat) =>
                    chat.id === chatId
                        ? { ...chat, title }
                        : chat
                )
            );
        },
        []
    );

    const value = useMemo<ChatContextType>(
        () => ({
            chats,
            currentChat,
            currentChatId,
            messages: currentChat?.messages ?? [],
            getChatsForDocument,
            openDocument,
            newChat,
            selectChat,
            deleteChat,
            addMessage,
            updateTitle,
        }),
        [
            chats,
            currentChat,
            currentChatId,
            getChatsForDocument,
            openDocument,
            newChat,
            selectChat,
            deleteChat,
            addMessage,
            updateTitle,
        ]
    );

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    );
}

export function useChat() {
    const context = useContext(ChatContext);

    if (!context) {
        throw new Error(
            "useChat must be used inside ChatProvider"
        );
    }

    return context;
}
