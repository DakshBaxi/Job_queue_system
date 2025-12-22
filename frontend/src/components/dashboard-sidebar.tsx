"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, List, PlusCircle, Settings, LogOut, Activity } from "lucide-react";
import { SignOutButton, useUser, UserButton } from "@clerk/nextjs";

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> { }

export function DashboardSidebar({ className }: SidebarProps) {
    const pathname = usePathname();
    const { user } = useUser();

    const routes = [
        {
            label: "Overview",
            icon: LayoutDashboard,
            href: "/dashboard",
            active: pathname === "/dashboard",
        },
        {
            label: "All Jobs",
            icon: List,
            href: "/dashboard/jobs",
            active: pathname === "/dashboard/jobs",
        },
        {
            label: "Create Job",
            icon: PlusCircle,
            href: "/dashboard/create",
            active: pathname === "/dashboard/create",
        },
        {
            label: "Monitoring",
            icon: Activity,
            href: "/dashboard/monitor",
            active: pathname === "/dashboard/monitor",
        }
    ];

    return (
        <div className={cn("pb-12 h-screen border-r border-white/5 bg-black/50 backdrop-blur-xl hidden lg:block w-64 fixed left-0 top-0", className)}>
            <div className="space-y-4 py-4 h-full flex flex-col">
                <div className="px-3 py-2">
                    <Link href="/" className="flex items-center pl-3 mb-10 mt-2">
                        <div className="h-8 w-8 rounded-lg bg-indigo-500 flex items-center justify-center mr-2">
                            <span className="font-bold text-white">JQ</span>
                        </div>
                        <h2 className="text-xl font-bold tracking-tight text-white">
                            JobQueue
                        </h2>
                    </Link>
                    <div className="space-y-1">
                        {routes.map((route) => (
                            <Button
                                key={route.href}
                                variant={route.active ? "secondary" : "ghost"}
                                className={cn(
                                    "w-full justify-start h-10 mb-1",
                                    route.active
                                        ? "bg-white/10 text-white hover:bg-white/15"
                                        : "text-zinc-400 hover:text-white hover:bg-white/5"
                                )}
                                asChild
                            >
                                <Link href={route.href}>
                                    <route.icon className="mr-2 h-4 w-4" />
                                    {route.label}
                                </Link>
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="mt-auto px-3 py-4">
                    <div className="rounded-xl bg-white/5 p-4 mb-4 border border-white/5">
                        <div className="flex items-center gap-3 mb-3">
                            <UserButton />
                            <div className="overflow-hidden">
                                <p className="text-sm font-medium text-white truncate">{user?.fullName}</p>
                                <p className="text-xs text-zinc-500 truncate">{user?.primaryEmailAddress?.emailAddress}</p>
                            </div>
                        </div>
                        <SignOutButton>
                            <Button variant="outline" size="sm" className="w-full justify-start text-xs border-white/10 hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/20">
                                <LogOut className="mr-2 h-3 w-3" />
                                Sign Out
                            </Button>
                        </SignOutButton>
                    </div>
                </div>
            </div>
        </div>
    );
}
