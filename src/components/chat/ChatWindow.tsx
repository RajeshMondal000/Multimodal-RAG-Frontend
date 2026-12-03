
import { useState } from "react";
import {
    FileText,
    Sparkles,
    BookOpen,
    Lightbulb,
    Search,
} from "lucide-react";

import { useDocuments } from "../../contexts/DocumentContext";
import { useChat } from "../../contexts/ChatContext";
import { useSettings } from "../../contexts/SettingsContext";

import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";

import { sendMessage } from "../../services/chat";
import { getErrorMessage } from "../../utils/apiError";

const suggestions = [
    {
        icon: BookOpen,
        title: "Summarize this document",
        description: "Get the main ideas and key takeaways.",
        prompt: "Provide a comprehensive summary of this document.",
    },
    {
        icon: Search,
        title: "Find key information",
        description: "Identify important facts and details.",
        prompt: "What are the most important facts and information in this document?",
    },
    {
        icon: Lightbulb,
        title: "Explain the concepts",
        description: "Break down complex topics simply.",
        prompt: "Explain the main concepts in this document in simple terms.",
    },
];

export default function ChatWindow() {
    const {
        currentChat,
        messages,
        addMessage,
        updateTitle,
    } = useChat();

    const { selectedDocument } = useDocuments();
    const { useGeneralKnowledge } = useSettings();

    const [loading, setLoading] = useState(false);

    async function handleSend(question: string) {
        if (!selectedDocument || !currentChat || loading) return;

        const chatId = currentChat.id;
        const documentId = selectedDocument.id;

        setLoading(true);

        if (messages.length === 0) {
            const title =
                question.length > 40
                    ? question.slice(0, 40) + "..."
                    : question;

            updateTitle(chatId, title);
        }

        addMessage(chatId, {
            role: "user",
            content: question,
        });

        try {
            const response = await sendMessage(
                question,
                documentId,
                useGeneralKnowledge
            );
            addMessage(chatId, {
                role: "assistant",
                content: response.answer,

                generation: response.generation?.fallbackUsed
                    ? response.generation
                    : undefined,
            });
        } catch (error) {
            console.error(error);

            addMessage(chatId, {
                role: "assistant",
                content: getErrorMessage(
                    error,
                    "Something went wrong while generating your response."
                ),
            });
        } finally {
            setLoading(false);
        }
    }

    if (!selectedDocument) {
        return (
            <div className="flex h-full flex-1 items-center justify-center overflow-y-auto px-5 py-12 sm:px-10">

                <div className="animate-fade-up mx-auto flex max-w-xl flex-col items-center text-center">

                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-[28px] border border-indigo-400/20 bg-gradient-to-br from-indigo-500/15 to-violet-500/10 text-indigo-300 shadow-2xl shadow-indigo-950/30">
                        <Sparkles size={36} />
                    </div>

                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-400">
                        Your AI workspace
                    </p>

                    <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                        Knowledge starts here.
                    </h2>

                    <p className="mt-4 max-w-md text-sm leading-7 text-slate-400">
                        Upload your documents and turn them into an interactive knowledge base. Ask questions, explore ideas and get contextual answers.
                    </p>

                    <div className="mt-9 grid w-full gap-3 text-left sm:grid-cols-3">
                        {[
                            { icon: FileText, title: "Upload", text: "Add your documents" },
                            { icon: Search, title: "Explore", text: "Find relevant information" },
                            { icon: Sparkles, title: "Understand", text: "Get AI-powered answers" },
                        ].map((item) => (
                            <div
                                key={item.title}
                                className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4"
                            >
                                <item.icon size={19} className="mb-3 text-indigo-400" />
                                <p className="text-sm font-medium text-slate-200">
                                    {item.title}
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    {item.text}
                                </p>
                            </div>
                        ))}
                    </div>

                    <p className="mt-6 text-xs text-slate-600">
                        Start by adding a document from the left sidebar.
                    </p>

                </div>

            </div>
        );
    }

    return (
        <div className="flex h-full min-w-0 flex-1 flex-col">

            {/* Document context header */}
            <div className="flex min-h-[76px] shrink-0 items-center justify-between border-b border-white/[0.06] px-5 sm:px-8">

                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/15 bg-indigo-500/10 text-indigo-300">
                        <FileText size={19} />
                    </div>

                    <div className="min-w-0">
                        <h2 className="truncate text-sm font-semibold text-slate-100 sm:text-base">
                            {selectedDocument.name}
                        </h2>

                        <p className="mt-0.5 text-[11px] text-slate-500">
                            Active document · Ask questions about this file
                        </p>
                    </div>
                </div>

                <div className="hidden shrink-0 items-center gap-2 rounded-full border border-emerald-400/10 bg-emerald-400/[0.06] px-3 py-1.5 sm:flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span className="text-[10px] font-medium text-emerald-300">
                        Source selected
                    </span>
                </div>

            </div>

            {/* Conversation area */}
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-7 sm:px-8 sm:py-9">

                <div className="mx-auto w-full max-w-[900px]">

                    {messages.length === 0 ? (
                        <div className="animate-fade-up flex min-h-[400px] flex-col justify-center">

                            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                                <Sparkles size={22} />
                            </div>

                            <p className="text-xs font-medium uppercase tracking-[0.16em] text-indigo-400">
                                Ready to explore
                            </p>

                            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                                What would you like to know?
                            </h3>

                            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-400">
                                Your document is selected. Ask anything about its contents or start with one of these suggestions.
                            </p>

                            <div className="mt-8 grid gap-3 md:grid-cols-3">
                                {suggestions.map((suggestion) => (
                                    <button
                                        key={suggestion.title}
                                        type="button"
                                        disabled={loading}
                                        onClick={() => void handleSend(suggestion.prompt)}
                                        className="group rounded-2xl border border-white/[0.07] bg-[#111b2c]/80 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-indigo-400/30 hover:bg-indigo-500/[0.06]"
                                    >
                                        <suggestion.icon
                                            size={19}
                                            className="text-indigo-400 transition-transform group-hover:scale-110"
                                        />

                                        <p className="mt-4 text-sm font-semibold text-slate-200">
                                            {suggestion.title}
                                        </p>

                                        <p className="mt-1.5 text-xs leading-5 text-slate-500">
                                            {suggestion.description}
                                        </p>
                                    </button>
                                ))}
                            </div>

                        </div>
                    ) : (
                        <ChatMessages
                            messages={messages}
                            isLoading={loading}
                        />
                    )}

                </div>

            </div>

            {/* Message composer */}
            <div className="shrink-0 border-t border-white/[0.06] bg-[#0c1423]/80 px-4 pb-4 pt-4 sm:px-8 sm:pb-6">

                <div className="mx-auto max-w-[900px]">
                    <ChatInput
                        onSend={handleSend}
                        disabled={loading}
                    />

                    <p className="mt-3 hidden text-center text-[10px] text-slate-600 sm:block">
                        AI responses may contain inaccuracies. Verify important information with your source document.
                    </p>
                </div>

            </div>

        </div>
    );
}
