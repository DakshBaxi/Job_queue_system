"use client";

import { StatsCards } from "@/components/stats-cards";
import { fetcher } from "@/lib/api";
import useSWR from "swr";
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    Legend
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#3b82f6']; // Emerald, Red, Amber, Blue

export default function MonitorPage() {
    // Fetch stats for distribution
    const { data: stats, isLoading: statsLoading } = useSWR("/stats", fetcher, { refreshInterval: 5000 });
    
    // Fetch recent jobs for trends (fetch 100 for better graph data)
    const { data: jobsData, isLoading: jobsLoading } = useSWR("/jobs?limit=100", fetcher, { refreshInterval: 5000 });

    const getStatusData = () => {
        if (!stats) return [];
        return [
            { name: 'Completed', value: stats.completed || 0 },
            { name: 'Failed', value: stats.failed || 0 },
            { name: 'Pending', value: stats.pending || 0 },
            { name: 'Running', value: stats.running || 0 },
        ].filter(item => item.value > 0);
    };

    const getTrendData = () => {
        if (!jobsData?.items) return [];
        
        // Group by minute/hour
        const grouped: Record<string, number> = {};
        [...jobsData.items].reverse().forEach((job: any) => {
            const date = new Date(job.createdAt);
            const key = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            grouped[key] = (grouped[key] || 0) + 1;
        });

        return Object.entries(grouped).map(([time, count]) => ({
            time,
            jobs: count
        })).slice(-20); // Last 20 data points
    };

    if (statsLoading || jobsLoading) {
         return <div className="flex h-96 items-center justify-center"><Loader2 className="animate-spin text-zinc-500" /></div>;
    }

    const statusData = getStatusData();
    const trendData = getTrendData();

    return (
        <div className="space-y-8 fade-in animate-in duration-500">
             <div className="flex items-center justify-between space-y-2 mb-6">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">System Monitor</h2>
                    <p className="text-muted-foreground">Real-time metrics and performance analytics.</p>
                </div>
                <div className="flex items-center space-x-2 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-medium text-emerald-500">Live Updates Active</span>
                </div>
            </div>
            
            <StatsCards />

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
                 
                 {/* Job Volume Trend Area Chart */}
                 <Card className="col-span-4 glass border-white/5 bg-zinc-900/40">
                    <CardHeader>
                        <CardTitle>Job Creation Volume</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[300px] w-full">
                            {trendData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={trendData}>
                                        <defs>
                                            <linearGradient id="colorJobs" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                                        <XAxis 
                                            dataKey="time" 
                                            stroke="#888" 
                                            fontSize={12} 
                                            tickLine={false} 
                                            axisLine={false}
                                        />
                                        <YAxis 
                                            stroke="#888" 
                                            fontSize={12} 
                                            tickLine={false} 
                                            axisLine={false} 
                                            tickFormatter={(value) => `${ value } `} 
                                        />
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Area 
                                            type="monotone" 
                                            dataKey="jobs" 
                                            stroke="#6366f1" 
                                            strokeWidth={2}
                                            fillOpacity={1} 
                                            fill="url(#colorJobs)" 
                                            isAnimationActive={true}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                                    Not enough data for trends
                                </div>
                            )}
                        </div>
                    </CardContent>
                 </Card>

                 {/* Status Distribution Pie Chart */}
                 <Card className="col-span-3 glass border-white/5 bg-zinc-900/40">
                    <CardHeader>
                        <CardTitle>Job Status Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-[300px] w-full flex items-center justify-center">
                            {statusData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={60}
                                            outerRadius={100}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {statusData.map((entry, index) => (
                                                <Cell key={`cell - ${ index } `} fill={COLORS[index % COLORS.length]} stroke="rgba(0,0,0,0.5)" strokeWidth={2} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="text-muted-foreground text-sm">No job data available</div>
                            )}
                        </div>
                    </CardContent>
                 </Card>

                 {/* Bar Chart for Attempts per Status (or derived metric) */}
                 <Card className="col-span-7 glass border-white/5 bg-zinc-900/40">
                    <CardHeader>
                        <CardTitle>Performance Overview</CardTitle>
                    </CardHeader>
                     <CardContent>
                         {/* Placeholder for more advanced metrics if API supports it later */}
                         <div className="h-[200px] w-full flex flex-col items-center justify-center border border-dashed border-white/10 rounded-lg bg-black/20">
                             <p className="text-muted-foreground text-sm mb-2">Detailed performance breakdown requires historical latency data.</p>
                             <p className="text-xs text-zinc-600">Upgrade backend to version 2.0 for execution time analytics.</p>
                         </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

