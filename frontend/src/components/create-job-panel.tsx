"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { useSWRConfig } from "swr";
import { Loader2, Play, Code, Zap } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

const TEMPLATES = {
    sleep: {
        short: 'Sleep (1s)',
        payload: '{\n  "duration": 1000\n}'
    },
    webhook: {
        short: 'Webhook Test',
        payload: '{\n  "url": "https://httpbin.org/post",\n  "method": "POST",\n  "data": { "hello": "world" }\n}'
    },
    heavy: {
        short: 'Heavy Computation',
        payload: '{\n  "iterations": 1000000,\n  "complexity": "high"\n}'
    }
};

export function CreateJobPanel() {
    const [type, setType] = useState("sleep");
    const [payload, setPayload] = useState(TEMPLATES.sleep.payload);
    const [loading, setLoading] = useState(false);
    const { mutate } = useSWRConfig();

    const applyTemplate = (key: keyof typeof TEMPLATES) => {
        setPayload(TEMPLATES[key].payload);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            let parsedPayload = {};
            try {
                parsedPayload = JSON.parse(payload);
            } catch (err) {
                alert("Invalid JSON payload");
                setLoading(false);
                return;
            }

            await api.createJob(type, parsedPayload);
            mutate("/stats");
            mutate((key) => typeof key === 'string' && key.startsWith('/jobs'));
        } catch (err) {
            console.error(err);
            alert("Failed to create job");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="glass border-white/5 bg-zinc-900/40 h-full flex flex-col">
            <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                    <Play className="h-5 w-5 text-indigo-500" />
                    Dispatch Job
                </CardTitle>
                <CardDescription>
                    Create and schedule background tasks
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-1">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Job Type</label>
                        <Select value={type} onValueChange={setType}>
                            <SelectTrigger className="bg-black/40 border-white/10 h-10">
                                <SelectValue placeholder="Select job type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="sleep">Sleep Job (Simulation)</SelectItem>
                                <SelectItem value="API_CALL">API Call (Webhook)</SelectItem>
                                <SelectItem value="IMAGE_PROCESS">Image Processing</SelectItem>
                                <SelectItem value="EMAIL_SEND">Email Dispatch</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                                <Code className="h-4 w-4" />
                                Payload
                            </label>
                            <div className="flex gap-2">
                                <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold self-center mr-1">Templates:</div>
                                {Object.entries(TEMPLATES).map(([key, tpl]) => (
                                    <button
                                        key={key}
                                        type="button"
                                        onClick={() => applyTemplate(key as any)}
                                        className="text-[10px] px-2 py-1 rounded bg-white/5 hover:bg-indigo-500/20 hover:text-indigo-400 transition-colors border border-white/5"
                                        title={tpl.short}
                                    >
                                        {key}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <Textarea
                            value={payload}
                            onChange={(e) => setPayload(e.target.value)}
                            className="font-mono min-h-[200px] bg-black/50 border-white/10 text-sm resize-none focus-visible:ring-indigo-500/50 text-zinc-300"
                            spellCheck={false}
                        />
                    </div>

                    <Button type="submit" disabled={loading} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-500/20 h-11 transition-all">
                        {loading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                            <Zap className="mr-2 h-4 w-4 fill-white" />
                        )}
                        {loading ? "Dispatching..." : "Dispatch Job"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
