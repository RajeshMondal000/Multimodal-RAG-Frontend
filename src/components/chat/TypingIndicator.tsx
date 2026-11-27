
import { Bot } from "lucide-react";

export default function TypingIndicator() {
    return (
        <div className="flex items-start gap-3 animate-fade-up">

            <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
                <Bot size={17} />
            </div>

            <div className="rounded-2xl rounded-tl-md border border-white/[0.06] bg-[#111a2b] px-5 py-4">
                <div className="flex items-center gap-3">

                    <span className="text-xs font-medium text-slate-400">
                        Thinking
                    </span>

                    <div className="flex items-center gap-1">
                        {[0, 1, 2].map((item) => (
                            <span
                                key={item}
                                className="h-1.5 w-1.5 animate-bounce rounded-full bg-indigo-400"
                                style={{
                                    animationDelay: `${item * 150}ms`,
                                }}
                            />
                        ))}
                    </div>

                </div>
            </div>

        </div>
    );
}
