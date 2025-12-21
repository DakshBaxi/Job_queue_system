import DashboardShell from "@/components/dashboard-shell";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Dashboard - JobQueue",
    description: "Job Processing Dashboard",
};

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <DashboardShell>{children}</DashboardShell>;
}
