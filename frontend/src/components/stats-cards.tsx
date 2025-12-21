"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetcher } from "@/lib/api";
import useSWR from "swr";
import { Activity, CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";

export function StatsCards() {
    const { data, error, isLoading } = useSWR("/stats", fetcher, {
        refreshInterval: 3000,
    });

    if (error) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                    <Card key={i} className="glass border-red-500/20">
                        <CardContent className="flex items-center justify-center p-6 text-red-500">
                            Failed to load
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    if (isLoading) {
        return (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                    <Card key={i} className="glass">
                        <CardContent className="flex items-center justify-center p-6">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    const stats = [
        {
            title: "Pending",
            value: data?.pending || 0,
            icon: Clock,
            className: "text-amber-500",
            bgClass: "bg-amber-500/10"
        },
        {
            title: "Running",
            value: data?.running || 0,
            icon: Activity,
            className: "text-blue-500",
            bgClass: "bg-blue-500/10"
        },
        {
            title: "Completed",
            value: data?.completed || 0,
            icon: CheckCircle,
            className: "text-green-500",
            bgClass: "bg-green-500/10"
        },
        {
            title: "Failed",
            value: data?.failed || 0,
            icon: XCircle,
            className: "text-red-500",
            bgClass: "bg-red-500/10"
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
                <Card key={stat.title} className="glass border-white/5 bg-zinc-900/40 backdrop-blur-md transition-all hover:bg-zinc-900/60">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                            {stat.title} Jobs
                        </CardTitle>
                        <div className={`p-2 rounded-full ${stat.bgClass}`}>
                            <stat.icon className={`h-4 w-4 ${stat.className}`} />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold tracking-tight">{stat.value}</div>
                        <p className="text-xs text-muted-foreground mt-1">
                            Current status
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
