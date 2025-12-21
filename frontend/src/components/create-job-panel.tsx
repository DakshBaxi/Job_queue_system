"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import { useSWRConfig } from "swr";
import { Loader2, Play, Code } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"

export function CreateJobPanel() {
    const [type, setType] = useState("sleep");
    const [payload, setPayload] = useState('{\n  "duration": 1000\n}');
    const [loading, setLoading] = useState(false);
    const { mutate } = useSWRConfig();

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
        <Card className="glass border-white/5 bg-zinc-900/40 h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Play className="h-5 w-5 text-primary" />
                    Create Job
                </CardTitle>
                <CardDescription>
                    Dispatch a new background task
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">Job Type</label>
                        <Select value={type} onValueChange={setType}>
                            <SelectTrigger className="bg-background/50 border-input/50">
                                <SelectValue placeholder="Select job type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="sleep">Sleep Job (Simulation)</SelectItem>
                                <SelectItem value="API_CALL">API Call (Webhook)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Code className="h-4 w-4" />
                            Payload (JSON)
                        </label>
                        <Textarea
                            value={payload}
                            onChange={(e) => setPayload(e.target.value)}
                            className="font-mono min-h-[150px] bg-black/40 border-input/50 text-sm resize-none focus-visible:ring-primary/50"
                            spellCheck={false}
                        />
                    </div>
                    <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-lg shadow-primary/20">
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Dispatch Job
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
