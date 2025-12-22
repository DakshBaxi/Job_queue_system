"use client";

import { useState } from "react";
import useSWR, { useSWRConfig } from "swr"; // Added useSWRConfig
import { fetcher, api } from "@/lib/api"; // Added api import
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { JobDetailsModal } from "@/components/job-details-modal";
import { Loader2, ChevronLeft, ChevronRight, Filter, List, MoreVertical, Ban, RefreshCcw } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
// Removed missing components

const LIMIT = 10;

const getStatusColor = (status: string) => {
    switch (status) {
        case "pending": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
        case "running": return "bg-blue-500/10 text-blue-500 border-blue-500/20 animate-pulse"; // Added pulse
        case "completed": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
        case "failed": return "bg-red-500/10 text-red-500 border-red-500/20";
        case "cancelled": return "bg-zinc-500/10 text-zinc-500 border-zinc-500/20";
        default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
};

export function JobsTable() {
    const [status, setStatus] = useState<string>("all");
    const [page, setPage] = useState(0);
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    const { mutate } = useSWRConfig(); // Use SWR config for mutations

    const queryStatus = status === "all" ? "" : status;
    const query = `?limit=${LIMIT}&offset=${page * LIMIT}${queryStatus ? `&status=${queryStatus}` : ""}`;
    const { data, isLoading } = useSWR(`/jobs${query}`, fetcher, {
        refreshInterval: 3000,
        keepPreviousData: true,
    });

    const items = data?.items || [];

    const handleAction = async (e: React.MouseEvent, action: 'retry' | 'cancel', id: string) => {
        e.stopPropagation(); // Prevent row click
        try {
            if (action === 'retry') {
                await api.retryJob(id);
            } else {
                await api.cancelJob(id);
            }
            mutate((key) => typeof key === 'string' && key.startsWith('/jobs')); // Revalidate jobs
            mutate('/stats');
        } catch (err) {
            console.error(err);
            alert(`Failed to ${action} job`);
        }
    }

    return (
        <Card className="glass border-white/5 bg-zinc-900/40 h-full flex flex-col shadow-sm overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent opacity-50" />
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6 border-b border-white/5">
                <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <List className="h-5 w-5 text-indigo-400" />
                        Job History
                    </CardTitle>
                    <CardDescription>
                        Monitor and manage background tasks
                    </CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Select
                        value={status}
                        onValueChange={(val) => {
                            setStatus(val);
                            setPage(0);
                        }}
                    >
                        <SelectTrigger className="w-[150px] bg-black/40 border-white/10 h-9 text-sm focus:ring-indigo-500/50">
                            <SelectValue placeholder="All Statuses" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Statuses</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="running">Running</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="failed">Failed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto p-0 min-h-[500px] relative">
                <div className="w-full">
                    <table className="w-full caption-bottom text-sm text-left">
                        <thead className="sticky top-0 z-10 [&_tr]:border-b border-white/5 bg-black/40 backdrop-blur-sm">
                            <tr className="border-b border-white/5 transition-colors text-xs uppercase tracking-wide text-muted-foreground/70">
                                <th className="h-10 px-6 align-middle font-medium w-[120px]">ID</th>
                                <th className="h-10 px-4 align-middle font-medium">Type</th>
                                <th className="h-10 px-4 align-middle font-medium">Status</th>
                                <th className="h-10 px-4 align-middle font-medium text-center">Attempts</th>
                                <th className="h-10 px-4 align-middle font-medium text-right">Created At</th>
                                <th className="h-10 px-4 align-middle font-medium w-[50px]"></th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0 bg-transparent">
                            {isLoading && !items.length ? (
                                <tr>
                                    <td colSpan={6} className="p-8">
                                        <div className="flex flex-col items-center gap-3 py-10">
                                            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                                            <p className="text-muted-foreground animate-pulse">Syncing with queue...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : items.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-8">
                                        <div className="flex flex-col items-center gap-2 py-10 opacity-50">
                                            <List className="h-12 w-12 text-muted-foreground" />
                                            <p className="text-sm font-medium">No jobs found</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                items.map((job: any) => (
                                    <tr
                                        key={job.id}
                                        className="border-b border-white/5 transition-colors hover:bg-white/5 cursor-pointer group"
                                        onClick={() => setSelectedJobId(job.id)}
                                    >
                                        <td className="p-4 px-6 align-middle font-mono text-xs text-muted-foreground group-hover:text-indigo-400 transition-colors">
                                            {job.id.slice(0, 8)}...
                                        </td>
                                        <td className="p-4 align-middle font-medium text-zinc-300">{job.type}</td>
                                        <td className="p-4 align-middle">
                                            <Badge className={`uppercase text-[10px] tracking-wider rounded-full px-2 py-0.5 border-0 font-bold shadow-none ${getStatusColor(job.status)}`}>
                                                {job.status}
                                            </Badge>
                                        </td>
                                        <td className="p-4 align-middle text-center font-mono text-xs">{job.attempts}</td>
                                        <td className="p-4 align-middle text-muted-foreground text-right tabular-nums text-xs">
                                            {new Date(job.createdAt).toLocaleTimeString()}
                                        </td>
                                        <td className="p-4 align-middle text-right">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={(e: React.MouseEvent) => handleAction(e, 'retry', job.id)}
                                                    className="h-8 w-8 hover:bg-indigo-500/20 hover:text-indigo-400"
                                                    title="Retry Job"
                                                >
                                                    <RefreshCcw className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={(e: React.MouseEvent) => handleAction(e, 'cancel', job.id)}
                                                    className="h-8 w-8 hover:bg-red-500/20 hover:text-red-400"
                                                    title="Cancel Job"
                                                >
                                                    <Ban className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </CardContent>
            <div className="flex items-center justify-between py-4 px-6 border-t border-white/5 bg-black/20">
                <div className="flex-1 text-xs text-muted-foreground">
                    Page {page + 1}
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        disabled={page === 0 || isLoading}
                        className="h-8 w-8 p-0 bg-transparent border-white/10 hover:bg-white/5"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => p + 1)}
                        disabled={items.length < LIMIT || isLoading}
                        className="h-8 w-8 p-0 bg-transparent border-white/10 hover:bg-white/5"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {selectedJobId && (
                <JobDetailsModal
                    jobId={selectedJobId}
                    onClose={() => setSelectedJobId(null)}
                />
            )}
        </Card>
    );
}
