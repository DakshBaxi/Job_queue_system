import { CreateJobPanel } from "@/components/create-job-panel";

export default function CreateJobPage() {
    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="space-y-2 mb-8 text-center sm:text-left">
                <h2 className="text-3xl font-bold tracking-tight">Create Job</h2>
                <p className="text-muted-foreground">Dispatch new background tasks using templates or custom payloads.</p>
            </div>
            <CreateJobPanel />
        </div>
    );
}
