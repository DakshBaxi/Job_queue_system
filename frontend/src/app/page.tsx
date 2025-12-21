"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export default function Home() {
  const { userId, login, loading: authLoading } = useAuth();
  const [inputValue, setInputValue] = useState("");
  const router = useRouter();
  const [isMounting, setIsMounting] = useState(true);

  useEffect(() => {
    setIsMounting(false);
  }, []);

  useEffect(() => {
    if (!authLoading && userId) {
      router.push("/dashboard");
    }
  }, [userId, authLoading, router]);

  const handleGenerate = () => {
    const newId = crypto.randomUUID();
    login(newId);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      login(inputValue.trim());
    }
  };

  if (isMounting || authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (userId) return null;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-muted/40">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Job Queue System</CardTitle>
          <CardDescription>
            Manage and monitor your background jobs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-sm font-medium">Existing User?</h3>
            <form onSubmit={handleLogin} className="flex space-x-2">
              <Input
                placeholder="Enter your User ID"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
              />
              <Button type="submit" disabled={!inputValue.trim()}>Sign In</Button>
            </form>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or</span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium">New User?</h3>
            <Button variant="outline" className="w-full" onClick={handleGenerate}>
              Generate New User ID
            </Button>
          </div>
        </CardContent>
        <CardFooter className="justify-center text-xs text-muted-foreground">
          This ID is your only credential. Don't lose it!
        </CardFooter>
      </Card>
    </main>
  );
}
