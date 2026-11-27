
import { useState } from "react";

import Header from "./Header";
import Sidebar from "./Sidebar";
import ChatWindow from "../chat/ChatWindow";

export default function AppLayout() {
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    return (
        <div className="flex h-[100dvh] flex-col overflow-hidden bg-[#080d18] text-slate-200">

            <Header
                onMenuClick={() => setMobileSidebarOpen(true)}
            />

            <main className="relative flex min-h-0 flex-1 overflow-hidden">

                <Sidebar
                    mobileOpen={mobileSidebarOpen}
                    onClose={() => setMobileSidebarOpen(false)}
                />

                <section className="flex min-w-0 flex-1 overflow-hidden bg-[#0a1020]">
                    <ChatWindow />
                </section>

            </main>

        </div>
    );
}
