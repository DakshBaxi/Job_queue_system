"use client";

import { useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { JobDetailsModal } from "@/components/job-details-modal";
import { Loader2, ChevronLeft, ChevronRight, Filter, List } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

const LIMIT = 10;

const getStatusColor = (status: string) => {
    switch (status) {
        case "pending": return "bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/20";
        case "running": return "bg-blue-500/10 text-blue-500 border-blue-500/20 hover:bg-blue-500/20";
        case "completed": return "bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20";
        case "failed": return "bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20";
        case "cancelled": return "bg-zinc-500/10 text-zinc-500 border-zinc-500/20 hover:bg-zinc-500/20";
        default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
};

export function JobsTable() {
    const [status, setStatus] = useState<string>("all"); // "all" for no filter
    const [page, setPage] = useState(0);
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

    // Poll jobs list
    const queryStatus = status === "all" ? "" : status;
    const query = `?limit=${LIMIT}&offset=${page * LIMIT}${queryStatus ? `&status=${queryStatus}` : ""}`;
    const { data, isLoading } = useSWR(`/jobs${query}`, fetcher, {
        refreshInterval: 3000,
        keepPreviousData: true,
    });

    const items = data?.items || [];

    return (
        <Card className="glass border-[rgba(255,255,255,0.06)] bg-transparent h-full flex flex-col shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-6">
                <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                        <List className="h-5 w-5 text-primary" />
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
                        <SelectTrigger className="w-[150px] bg-background/50 border-input/50 h-9 text-sm">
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
            <CardContent className="flex-1 overflow-auto p-0 min-h-[400px]">
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm text-left">
                        <thead className="sticky top-0 z-10 [&_tr]:border-b border-[rgba(255,255,255,0.06)] bg-[rgba(255,255,255,0.03)] backdrop-blur-sm">
                            <tr className="border-b border-[rgba(255,255,255,0.06)] transition-colors text-xs uppercase tracking-wide text-muted-foreground">
                                <th className="h-10 px-4 align-middle font-medium text-muted-foreground w-[100px]">ID</th>
                                <th className="h-10 px-4 align-middle font-medium text-muted-foreground">Type</th>
                                <th className="h-10 px-4 align-middle font-medium text-muted-foreground">Status</th>
                                <th className="h-10 px-4 align-middle font-medium text-muted-foreground text-center">Attempts</th>
                                <th className="h-10 px-4 align-middle font-medium text-muted-foreground text-right">Created At</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {isLoading && !items.length ? (
                                <tr>
                                    <td colSpan={5} className="p-8">
                                        <div className="flex flex-col items-center gap-3">
                                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                            <p className="text-muted-foreground">Fetching jobs — updates automatically.</p>
                                        </div>
                                    </td>

                                </tr>
                            ) : items.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8">
                                        <div className="flex flex-col items-center gap-2 jobs-empty">
                                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-70">
                                                <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                            <p className="text-sm font-medium">No jobs found</p>
                                            <p className="text-xs text-muted-foreground">Create a job or check your backend connection.</p>
                                        </div>
                                    </td>
                                </tr> 
                            ) : (
                                items.map((job: any) => (
                                    <tr
                                        key={job.id}
                                        className="border-b border-[rgba(255,255,255,0.03)] transition-colors hover:bg-[rgba(255,255,255,0.04)] odd:bg-[rgba(255,255,255,0.01)] cursor-pointer group"
                                        onClick={() => setSelectedJobId(job.id)}
                                    >
                                        <td className="p-4 align-middle font-mono text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                                            {job.id.slice(0, 8)}...
                                        </td>
                                        <td className="p-4 align-middle font-medium">{job.type}</td>
                                        <td className="p-4 align-middle">
                                            <Badge className={`uppercase text-[11px] tracking-wider rounded-full px-3 py-0.5 border font-semibold ${getStatusColor(job.status)}`}>
                                                {job.status}
                                            </Badge>
                                        </td>
                                        <td className="p-4 align-middle text-center">{job.attempts}</td>
                                        <td className="p-4 align-middle text-muted-foreground text-right tabular-nums">
                                            {new Date(job.createdAt).toLocaleTimeString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </CardContent>
            <div className="flex items-center justify-between py-3 px-4 border-t border-[rgba(255,255,255,0.03)] bg-transparent">
                <div className="flex-1 text-xs text-muted-foreground">
                    Showing page {page + 1}
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(0, p - 1))}
                        disabled={page === 0 || isLoading}
                        className="h-8 w-8 p-0 bg-transparent border-input/50"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => p + 1)}
                        disabled={items.length < LIMIT || isLoading}
                        className="h-8 w-8 p-0 bg-transparent border-input/50"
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
