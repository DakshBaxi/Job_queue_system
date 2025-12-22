import React from 'react'
import { Button } from "@/components/ui/button";
import { SignInButton, SignUpButton, SignedIn, SignedOut } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Zap, Shield, Cpu } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-background">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-500/20 rounded-full blur-[120px] opacity-50" />
          <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-purple-500/10 rounded-full blur-[100px] opacity-30" />
        </div>

        <div className="container relative z-10 mx-auto px-4 md:px-6 text-center">
          <div className="inline-flex items-center rounded-full border border-[rgba(255,255,255,0.08)] bg-[rgba(255,255,255,0.02)] px-3 py-1 text-sm text-muted-foreground backdrop-blur-xl mb-8">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500 mr-2 animate-pulse"></span>
            Enterprise Grade Job Processing
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-white/90 to-white/50 mb-6 max-w-4xl mx-auto">
            Scale your background jobs with confidence.
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            A high-performance, distributed job queue system designed for reliability and scale.
            Monitor, manage, and process millions of jobs with real-time insights.
          </p>

          <div className="flex items-center justify-center gap-4">
            <SignedOut>
              <SignUpButton mode="modal">
                <Button size="lg" className="h-12 px-8 text-base bg-white text-black hover:bg-white/90 font-medium">
                  Start for free <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </SignUpButton>
              <SignInButton mode="modal">
                <Button size="lg" variant="outline" className="h-12 px-8 text-base border-[rgba(255,255,255,0.1)] bg-transparent hover:bg-[rgba(255,255,255,0.05)]">
                  Sign in
                </Button>
              </SignInButton>
            </SignedOut>

            <SignedIn>
              <Link href="/dashboard">
                <Button size="lg" className="h-12 px-8 text-base bg-white text-black hover:bg-white/90 font-medium">
                  Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </SignedIn>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 bg-black/50 border-t border-[rgba(255,255,255,0.03)]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Ultra Low Latency",
                description: "Optimized for speed with in-memory processing and persistent storage fallback."
              },
              {
                icon: Shield,
                title: "Reliable & Secure",
                description: "Built-in redundancy, automatic retries, and comprehensive error handling."
              },
              {
                icon: Cpu,
                title: "Real-time Monitoring",
                description: "Watch your queues in real-time with detailed metrics and instant status updates."
              }
            ].map((feature, i) => (
              <div key={i} className="group p-8 rounded-2xl border border-[rgba(255,255,255,0.05)] bg-[rgba(255,255,255,0.01)] hover:bg-[rgba(255,255,255,0.03)] transition-all duration-300">
                <div className="h-12 w-12 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="h-6 w-6 text-indigo-400" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-white">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats/Social Proof */}
      <section className="py-20 border-t border-[rgba(255,255,255,0.03)]">
        <div className="container mx-auto px-4 md:px-6">
          <div className="rounded-3xl border border-[rgba(255,255,255,0.05)] bg-[rgba(255,255,255,0.01)] p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5" />
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
              <div>
                <h2 className="text-3xl font-bold mb-2">Ready to scale?</h2>
                <p className="text-muted-foreground">Join thousands of developers building the future.</p>
              </div>
              <div className="flex gap-12">
                {[
                  { value: "99.9%", label: "Uptime" },
                  { value: "10M+", label: "Jobs/Day" },
                  { value: "<50ms", label: "Latency" }
                ].map((stat, i) => (
                  <div key={i}>
                    <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                    <div className="text-sm text-muted-foreground uppercase tracking-wider font-medium">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}