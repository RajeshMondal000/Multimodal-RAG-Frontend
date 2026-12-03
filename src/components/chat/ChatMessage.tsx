import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import {
    Prism as SyntaxHighlighter,
} from "react-syntax-highlighter";

import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

import {
    Bot,
    UserRound,
    Zap,
} from "lucide-react";

import type { GenerationInfo } from "../../types/chat";


interface ChatMessageProps {
    role: "user" | "assistant";
    content: string;
    generation?: GenerationInfo;
}


const markdownComponents: Components = {
    code({ className, children, ...props }) {
        const match = /language-(\w+)/.exec(className || "");

        if (match) {
            return (
                <SyntaxHighlighter
                    style={oneDark}
                    language={match[1]}
                    PreTag="div"
                    customStyle={{
                        margin: "14px 0",
                        borderRadius: "12px",
                        border: "1px solid #293449",
                        background: "#0b1220",
                        fontSize: "12px",
                        padding: "16px",
                    }}
                >
                    {String(children).replace(/\n$/, "")}
                </SyntaxHighlighter>
            );
        }

        return (
            <code className={className} {...props}>
                {children}
            </code>
        );
    },
};


export default function ChatMessage({
    role,
    content,
    generation,
}: ChatMessageProps) {
    const isUser = role === "user";

    const fallbackStatus =
        generation?.fallbackReason?.providerStatus ??
        (
            generation?.fallbackReason?.httpStatus
                ? `HTTP ${generation.fallbackReason.httpStatus}`
                : "a temporary upstream error"
        );

    return (
        <div
            className={`animate-fade-up flex gap-3 ${isUser ? "justify-end" : "justify-start"
                }`}
        >

            {!isUser && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                    <Bot size={17} />
                </div>
            )}

            <div
                className={`min-w-0 ${isUser
                    ? "max-w-[85%] sm:max-w-[75%]"
                    : "max-w-[92%] flex-1 sm:max-w-[88%]"
                    }`}
            >

                <p
                    className={`mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] ${isUser
                        ? "text-right text-slate-500"
                        : "text-indigo-400"
                        }`}
                >
                    {isUser ? "You" : "RAG Assistant"}
                </p>

                <div
                    className={`rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 ${isUser
                        ? "rounded-tr-md border border-indigo-400/20 bg-indigo-500/15 text-slate-100"
                        : "rounded-tl-md border border-white/[0.06] bg-[#111a2b]/80 text-slate-300"
                        }`}
                >

                    {/* Fallback model notification */}
                    {!isUser && generation?.fallbackUsed && (
                        <div className="mb-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] p-3.5">

                            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                                <Zap size={14} />
                                Gemini unavailable — Groq fallback activated
                            </div>

                            <p className="mt-2 text-xs leading-6 text-slate-300">
                                Primary model{" "}
                                <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-amber-200">
                                    {generation.primaryModel}
                                </code>{" "}
                                encountered an upstream error (
                                {fallbackStatus}).
                            </p>

                            <p className="mt-2 text-xs leading-6 text-slate-400">
                                This response was generated using{" "}
                                <code className="rounded bg-white/[0.06] px-1.5 py-0.5 text-emerald-300">
                                    {generation.modelProvider} · {generation.modelUsed}
                                </code>.
                            </p>

                        </div>
                    )}

                    {isUser ? (
                        <p className="whitespace-pre-wrap text-sm leading-7">
                            {content}
                        </p>
                    ) : (
                        <div className="markdown-content">
                            <ReactMarkdown
                                remarkPlugins={[remarkGfm]}
                                components={markdownComponents}
                            >
                                {content}
                            </ReactMarkdown>
                        </div>
                    )}

                </div>

            </div>

            {isUser && (
                <div className="mt-7 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.05] text-slate-300">
                    <UserRound size={16} />
                </div>
            )}

        </div>
    );
}