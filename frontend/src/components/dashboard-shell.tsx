"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";
import { DashboardSidebar } from "@/components/dashboard-sidebar";

export default function DashboardShell({
    children,
}: {
    children: React.ReactNode;
}) {
    const { user, isLoaded } = useUser();
    const router = useRouter();

    useEffect(() => {
        if (isLoaded && !user) {
            router.push("/");
        }
    }, [isLoaded, user, router]);

    if (!isLoaded) {
        return <div className="flex h-screen items-center justify-center text-zinc-500">Loading application...</div>;
    }

    if (!user) {
        return null;
    }

    return (
        <div className="flex min-h-screen bg-black text-white">
            <DashboardSidebar />
            <main className="flex-1 lg:pl-64 transition-all duration-300">
                <div className="container mx-auto p-8 pt-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {children}
                </div>
            </main>
        </div>
    );
}
