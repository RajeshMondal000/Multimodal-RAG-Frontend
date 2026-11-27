
import { MessageSquare } from "lucide-react";

import { useChat } from "../../contexts/ChatContext";
import { useDocuments } from "../../contexts/DocumentContext";

import ChatHistoryItem from "./ChatHistoryItem";

export default function ChatHistory() {
    const {
        getChatsForDocument,
        currentChat,
        selectChat,
        deleteChat,
    } = useChat();

    const { selectedDocument } = useDocuments();

    const documentChats = selectedDocument
        ? getChatsForDocument(selectedDocument.id)
        : [];

    if (!selectedDocument) {
        return (
            <div className="flex flex-col items-center justify-center px-3 py-8 text-center">
                <MessageSquare size={20} className="text-slate-700" />
                <p className="mt-2 text-xs text-slate-600">
                    Select a document to view conversations.
                </p>
            </div>
        );
    }

    if (documentChats.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-white/[0.07] px-3 py-6 text-center">
                <MessageSquare size={20} className="mx-auto text-slate-600" />
                <p className="mt-2 text-xs text-slate-500">
                    No conversations yet.
                </p>
                <p className="mt-1 text-[10px] text-slate-600">
                    Start a new conversation.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-1.5">
            {documentChats.map((chat) => (
                <ChatHistoryItem
                    key={chat.id}
                    chat={chat}
                    selected={chat.id === currentChat?.id}
                    onClick={() => selectChat(chat.id)}
                    onDelete={() => deleteChat(chat.id)}
                />
            ))}
        </div>
    );
}
