"use client"


import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { SignOutButton, useUser } from "@clerk/nextjs";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function DashboardHeader() {
    const {user,isLoaded} = useUser()
    const router = useRouter()
  useEffect(() => {
     if (!isLoaded) return; // Wait for Clerk to load
         if(!user){
        // If session is not available, redirect to sign-in
        router.push('/oauth/authorise/sign-in');
        return
      }
  }, [user,isLoaded]);

    return (
        <header className="border-b">
            <div className="flex h-16 items-center px-4 container mx-auto">
                <div className="mr-4 hidden md:flex">
                    <Link className="mr-6 flex items-center space-x-2" href="/dashboard">
                        <span className="hidden font-bold sm:inline-block">JobQueue</span>
                    </Link>
                    <nav className="flex items-center space-x-6 text-sm font-medium">
                        <Link
                            className="transition-colors hover:text-foreground/80 text-foreground"
                            href="/dashboard"
                        >
                            Dashboard
                        </Link>
                    </nav>
                </div>
                <div className="flex flex-1 items-center justify-end space-x-2">
                    <span className="text-xs text-muted-foreground mr-2 font-mono">
                        {user?.id?.slice(0, 8)}...
                    </span>
                    <ModeToggle />
                   <SignOutButton>
      <button>Sign Out</button> {/* Custom button content */}
    </SignOutButton>
                </div>
            </div>
        </header>
    );
}
