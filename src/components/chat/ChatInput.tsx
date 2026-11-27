
import {
    useState,
    type FormEvent,
    type KeyboardEvent,
} from "react";

import {
    ArrowUp,
    LoaderCircle,
    Sparkles,
} from "lucide-react";

interface ChatInputProps {
    onSend: (message: string) => Promise<void>;
    disabled?: boolean;
}

export default function ChatInput({
    onSend,
    disabled,
}: ChatInputProps) {
    const [message, setMessage] = useState("");

    async function handleSend() {
        const question = message.trim();

        if (!question || disabled) return;

        setMessage("");

        try {
            await onSend(question);
        } catch (error) {
            console.error(error);
            setMessage(question);
        }
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        void handleSend();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            void handleSend();
        }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="relative rounded-2xl border border-white/[0.10] bg-[#131e30] p-2 shadow-2xl shadow-black/20 transition-all focus-within:border-indigo-400/40 focus-within:shadow-indigo-950/20"
        >

            <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your document..."
                disabled={disabled}
                rows={1}
                className="block max-h-36 min-h-[48px] w-full resize-y bg-transparent px-3 py-3 text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-500 disabled:opacity-50 sm:px-4"
            />

            <div className="flex items-center justify-between px-2 pb-1">

                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                    <Sparkles size={13} className="text-indigo-400" />
                    <span>Powered by your document context</span>
                </div>

                <div className="flex items-center gap-3">

                    <span className="hidden text-[10px] text-slate-600 sm:inline">
                        Shift + Enter for new line
                    </span>

                    <button
                        type="submit"
                        disabled={disabled || !message.trim()}
                        aria-label="Send message"
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-950/30 transition-all hover:bg-indigo-400 hover:shadow-indigo-900/40 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-500 disabled:shadow-none"
                    >
                        {disabled ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <ArrowUp size={19} strokeWidth={2.5} />
                        )}
                    </button>

                </div>
            </div>

        </form>
    );
}
