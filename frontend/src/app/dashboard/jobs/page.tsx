import { JobsTable } from "@/components/jobs-table";

export default function JobsPage() {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between space-y-2 mb-6">
                <h2 className="text-3xl font-bold tracking-tight">All Jobs</h2>
                <p className="text-muted-foreground">Detailed history and management of all background tasks.</p>
            </div>
            <div className="h-[calc(100vh-200px)]">
                <JobsTable />
            </div>
        </div>
    );
}
