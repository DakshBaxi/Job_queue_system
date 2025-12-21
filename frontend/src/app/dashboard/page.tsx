import { CreateJobPanel } from "@/components/create-job-panel";
import { JobsTable } from "@/components/jobs-table";
import { StatsCards } from "@/components/stats-cards";

export default function DashboardPage() {
    return (
        <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            </div>

            <StatsCards />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <div className="col-span-4 lg:col-span-5">
                    <JobsTable />
                </div>
                <div className="col-span-4 lg:col-span-2">
                    <CreateJobPanel />
                </div>
            </div>
        </div>
    );
}
