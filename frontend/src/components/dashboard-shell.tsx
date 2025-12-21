"use client";

import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DashboardHeader } from "@/components/dashboard-header";

export default function DashboardShell({
    children,
}: {
    children: React.ReactNode;
}) {
    const { userId, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !userId) {
            router.push("/");
        }
    }, [loading, userId, router]);

    if (loading) {
        return <div className="flex h-screen items-center justify-center">Loading...</div>;
    }

    if (!userId) {
        return null; // Will redirect
    }

    return (
        <div className="flex min-h-screen flex-col">
            <DashboardHeader />
            <main className="flex-1 space-y-4 p-8 pt-6 container mx-auto">
                {children}
            </main>
        </div>
    );
}
