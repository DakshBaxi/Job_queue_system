"use client"

import { useAuth } from "@/hooks/use-auth";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function DashboardHeader() {
    const { logout, userId } = useAuth();

    return (
        <header className="border-b">
            <div className="flex h-16 items-center px-4 container mx-auto">
                <div className="mr-4 hidden md:flex">
                    <Link className="mr-6 flex items-center space-x-2" href="/dashboard">
                        <span className="hidden font-bold sm:inline-block">JobQueue</span>
                    </Link>
                    <nav className="flex items-center space-x-6 text-sm font-medium">
                        <Link
                            className="transition-colors hover:text-foreground/80 text-foreground"
                            href="/dashboard"
                        >
                            Dashboard
                        </Link>
                    </nav>
                </div>
                <div className="flex flex-1 items-center justify-end space-x-2">
                    <span className="text-xs text-muted-foreground mr-2 font-mono">
                        {userId?.slice(0, 8)}...
                    </span>
                    <ModeToggle />
                    <Button variant="ghost" size="icon" onClick={logout} title="Logout">
                        <LogOut className="h-5 w-5" />
                    </Button>
                </div>
            </div>
        </header>
    );
}
