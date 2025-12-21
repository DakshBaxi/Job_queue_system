"use client";

import { useState } from "react";
import { X, RefreshCcw, Ban, Activity, Clock, CheckCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api, fetcher } from "@/lib/api";
import useSWR, { useSWRConfig } from "swr";

interface JobDetailsModalProps {
    jobId: string;
    onClose: () => void;
}

const getStatusColor = (status: string) => {
    switch (status) {
        case "pending": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
        case "running": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
        case "completed": return "bg-green-500/10 text-green-500 border-green-500/20";
        case "failed": return "bg-red-500/10 text-red-500 border-red-500/20";
        case "cancelled": return "bg-zinc-500/10 text-zinc-500 border-zinc-500/20";
        default: return "bg-gray-500/10 text-gray-500 border-gray-500/20";
    }
};

const getStatusIcon = (status: string) => {
    switch (status) {
        case "pending": return Clock;
        case "running": return Activity;
        case "completed": return CheckCircle;
        case "failed": return XCircle;
        default: return Activity;
    }
};

export function JobDetailsModal({ jobId, onClose }: JobDetailsModalProps) {
    const { data: job, error, isLoading } = useSWR(jobId ? `/jobs/${jobId}` : null, fetcher);
    const { mutate } = useSWRConfig();
    const [actionLoading, setActionLoading] = useState(false);

    const handleRetry = async () => {
        try {
            setActionLoading(true);
            await api.retryJob(jobId);
            mutate(`/jobs/${jobId}`);
            mutate("/stats");
        } catch (e) {
            alert("Failed to retry");
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = async () => {
        try {
            setActionLoading(true);
            await api.cancelJob(jobId);
            mutate(`/jobs/${jobId}`);
            mutate("/stats");
        } catch (e) {
            alert("Failed to cancel");
        } finally {
            setActionLoading(false);
        }
    };

    if (!jobId) return null;

    const StatusIcon = job?.data ? getStatusIcon(job.data.status) : Activity;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="relative w-full max-w-lg border border-white/10 bg-zinc-900/95 shadow-2xl rounded-xl overflow-hidden glass">
                <div className="flex flex-col space-y-2 text-center sm:text-left p-6 border-b border-white/5">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
                                <StatusIcon className="h-4 w-4" />
                            </div>
                            <h2 className="text-lg font-semibold tracking-tight">Job Details</h2>
                        </div>
                        <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/10">
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="py-10 text-center text-muted-foreground animate-pulse">Loading job data...</div>
                ) : error || !job?.data ? (
                    <div className="py-10 text-center text-red-500">Failed to load details</div>
                ) : (
                    <div className="p-6 space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Status</span>
                                <div>
                                    <Badge className={`uppercase text-[10px] tracking-wider px-2 py-0.5 border shadow-none ${getStatusColor(job.data.status)}`}>
                                        {job.data.status}
                                    </Badge>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Type</span>
                                <div className="font-medium text-sm">{job.data.type}</div>
                            </div>
                            <div className="space-y-1">
                                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Attempts</span>
                                <div className="font-mono text-sm">{job.data.attempts} / {job.data.maxAttempts}</div>
                            </div>
                            <div className="space-y-1">
                                <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">ID</span>
                                <div className="font-mono text-xs text-muted-foreground truncate" title={job.data.id}>{job.data.id}</div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Payload</span>
                            <div className="relative rounded-lg bg-black/40 border border-white/5 p-3 overflow-hidden">
                                <pre className="max-h-[150px] overflow-auto text-xs font-mono text-zinc-300 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                                    {JSON.stringify(job.data.payload, null, 2)}
                                </pre>
                            </div>
                        </div>

                        {job.data.error && (
                            <div className="space-y-2">
                                <span className="text-xs uppercase tracking-wider text-red-500 font-semibold">Error Trace</span>
                                <div className="relative rounded-lg bg-red-950/20 border border-red-500/20 p-3 overflow-hidden">
                                    <pre className="max-h-[100px] overflow-auto text-xs font-mono text-red-400 scrollbar-thin scrollbar-thumb-red-500/20 scrollbar-track-transparent">
                                        {JSON.stringify(job.data.error, null, 2)}
                                    </pre>
                                </div>
                            </div>
                        )}

                        <div className="text-xs text-muted-foreground space-y-1 pt-4 border-t border-white/5 flex justify-between items-center">
                            <div>
                                <span className="text-zinc-500 block">Created</span>
                                {new Date(job.data.createdAt).toLocaleString()}
                            </div>
                            <div className="text-right">
                                <span className="text-zinc-500 block">Last Updated</span>
                                {new Date(job.data.updatedAt).toLocaleString()}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            {job.data.status === 'failed' && (
                                <Button variant="outline" size="sm" onClick={handleRetry} disabled={actionLoading} className="border-primary/50 text-primary hover:bg-primary/10 hover:text-primary">
                                    <RefreshCcw className="mr-2 h-4 w-4" />
                                    Retry Job
                                </Button>
                            )}
                            {(job.data.status === 'pending' || job.data.status === 'running') && (
                                <Button variant="destructive" size="sm" onClick={handleCancel} disabled={actionLoading}>
                                    <Ban className="mr-2 h-4 w-4" />
                                    Cancel Job
                                </Button>
                            )}
                            <Button variant="secondary" size="sm" onClick={onClose}>
                                Close
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
