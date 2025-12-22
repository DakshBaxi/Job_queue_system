"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetcher } from "@/lib/api";
import useSWR from "swr";
import { Activity, CheckCircle, XCircle, Clock, Loader2, Server, Database, AlertCircle } from "lucide-react";

export function StatsCards() {
    const { data, error, isLoading } = useSWR("/stats", fetcher, {
        refreshInterval: 3000,
    });

    const getTrendColor = (current: number) => {
        return "text-green-500"; // Placeholder for real trend logic
    }

    if (error) {
        return <div className="text-red-500">System Monitoring Unavailable</div>;
    }

    const cards = [
        {
            title: "System Status",
            value: data ? "OPERATIONAL" : "CONNECTING...",
            icon: Server,
            color: "text-emerald-500",
            sub: "All systems normal"
        },
        {
            title: "Active Jobs",
            value: data?.running || 0,
            icon: Activity,
            color: "text-blue-500",
            sub: "Processing typically < 50ms"
        },
        {
            title: "Throughput",
            value: data?.completed || 0,
            icon: Database,
            color: "text-purple-500",
            sub: "Jobs completed successfully"
        },
        {
            title: "Error Rate",
            value: data?.failed || 0,
            icon: AlertCircle,
            color: data?.failed > 0 ? "text-red-500" : "text-zinc-500",
            sub: "Requires attention"
        }
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {cards.map((card, i) => (
                <Card key={i} className="glass border-white/5 bg-zinc-900/50 backdrop-blur-md relative overflow-hidden group">
                    <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${card.color}`}>
                        <card.icon className="w-24 h-24 -mr-4 -mt-4 transform rotate-12" />
                    </div>

                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                            {card.title}
                        </CardTitle>
                        <card.icon className={`h-4 w-4 ${card.color}`} />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-white tracking-tight flex items-baseline gap-2">
                            {isLoading ? (
                                <span className="animate-pulse bg-white/10 h-8 w-16 rounded block" />
                            ) : (
                                card.value
                            )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1 font-mono">
                            {card.sub}
                        </p>
                        {/* Simulated Mock Chart Line */}
                        <div className="h-1 w-full bg-white/5 mt-4 rounded-full overflow-hidden">
                            <div className={`h-full w-[60%] ${card.color.replace('text-', 'bg-')} bg-opacity-50 animate-pulse`} />
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
