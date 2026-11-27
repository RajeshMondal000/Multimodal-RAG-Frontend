
import {
    BrainCircuit,
    PanelLeft,
    Sparkles,
} from "lucide-react";

import { useSettings } from "../../contexts/SettingsContext";
import { useServiceHealth } from "../../hooks/useServiceHealth";
import type { ConnectionStatus } from "../../services/healthService";

interface HeaderProps {
    onMenuClick?: () => void;
}

function ServicePill({
    name,
    status,
}: {
    name: string;
    status: ConnectionStatus;
}) {
    const styles: Record<
        ConnectionStatus,
        { dot: string; text: string }
    > = {
        checking: {
            dot: "bg-amber-400 animate-pulse",
            text: "Checking...",
        },
        connected: {
            dot: "bg-emerald-400",
            text: "Connected",
        },
        degraded: {
            dot: "bg-amber-400",
            text: "Partial",
        },
        unavailable: {
            dot: "bg-red-400",
            text: "Unavailable",
        },
        unknown: {
            dot: "bg-slate-500",
            text: "Unknown",
        },
    };

    const style = styles[status];

    return (
        <div
            title={`${name}: ${style.text}`}
            className="flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-2"
        >
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} />

            <span className="text-[11px] font-medium text-slate-300">
                {name}
            </span>

            <span
                className={`text-[10px] ${
                    status === "connected"
                        ? "text-emerald-400"
                        : status === "unavailable"
                            ? "text-red-400"
                            : status === "degraded"
                                ? "text-amber-400"
                                : "text-slate-500"
                }`}
            >
                {style.text}
            </span>
        </div>
    );
}

export default function Header({ onMenuClick }: HeaderProps) {
    const {
        useGeneralKnowledge,
        setUseGeneralKnowledge,
    } = useSettings();

    const { health } = useServiceHealth();

    return (
        <header className="relative z-20 flex h-[72px] shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#0c1322]/95 px-4 backdrop-blur-xl sm:px-6">

            {/* Brand */}
            <div className="flex min-w-0 items-center gap-3">

                <button
                    type="button"
                    onClick={onMenuClick}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-slate-400 hover:bg-white/[0.08] hover:text-white lg:hidden"
                    aria-label="Open navigation"
                >
                    <PanelLeft size={19} />
                </button>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300">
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

            {/* Service Status + Settings */}
            <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-4">

                <div className="hidden items-center gap-2 md:flex">
                    <ServicePill
                        name="Qdrant"
                        status={health.qdrant}
                    />

                    <ServicePill
                        name="Gemini"
                        status={health.gemini}
                    />
                </div>

                {/* General knowledge */}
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
