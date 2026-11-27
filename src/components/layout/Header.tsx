
import {
    BrainCircuit,
    PanelLeft,
    Sparkles,
} from "lucide-react";

import { useSettings } from "../../contexts/SettingsContext";

interface HeaderProps {
    onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    const {
        useGeneralKnowledge,
        setUseGeneralKnowledge,
    } = useSettings();

    return (
        <header className="relative z-20 flex h-[72px] shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#0c1322]/95 px-4 backdrop-blur-xl sm:px-6">

            <div className="flex min-w-0 items-center gap-3">

                <button
                    type="button"
                    onClick={onMenuClick}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-slate-400 hover:bg-white/[0.08] hover:text-white lg:hidden"
                    aria-label="Open navigation"
                >
                    <PanelLeft size={19} />
                </button>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-gradient-to-br from-indigo-500/25 to-violet-500/10 text-indigo-300 shadow-lg shadow-indigo-950/20">
                    <BrainCircuit size={22} />
                </div>

                <div className="min-w-0">
                    <h1 className="truncate text-[15px] font-semibold tracking-tight text-slate-100 sm:text-base">
                        Multimodal RAG
                        <span className="ml-1.5 font-medium text-indigo-400">
                            Assistant
                        </span>
                    </h1>

                    <p className="hidden text-[11px] text-slate-500 sm:block">
                        Your intelligent document workspace
                    </p>
                </div>

            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-4">

                <div className="hidden items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 sm:flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                    <span className="text-[11px] font-medium text-slate-400">
                        AI Workspace
                    </span>
                </div>

                <div className="flex items-center gap-2.5 border-l border-white/[0.08] pl-3 sm:pl-4">

                    <div className="hidden text-right sm:block">
                        <p className="text-xs font-medium text-slate-200">
                            General knowledge
                        </p>

                        <p className="text-[10px] text-slate-500">
                            {useGeneralKnowledge
                                ? "Enabled"
                                : "Document context only"}
                        </p>
                    </div>

                    <span className="text-xs font-medium text-slate-400 sm:hidden">
                        {useGeneralKnowledge ? "General AI" : "Doc only"}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setUseGeneralKnowledge(!useGeneralKnowledge)
                        }
                        role="switch"
                        aria-checked={useGeneralKnowledge}
                        aria-label="Toggle general knowledge"
                        className={`relative flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                            useGeneralKnowledge
                                ? "border-indigo-400/40 bg-indigo-500"
                                : "border-white/10 bg-slate-700"
                        }`}
                    >
                        <span
                            className={`absolute h-4 w-4 rounded-full bg-white shadow transition-transform ${
                                useGeneralKnowledge
                                    ? "translate-x-[23px]"
                                    : "translate-x-1"
                            }`}
                        />
                    </button>

                </div>

                <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-indigo-400/20 bg-indigo-500/10 text-indigo-300 md:flex">
                    <Sparkles size={17} />
                </div>

            </div>
        </header>
    );
}
