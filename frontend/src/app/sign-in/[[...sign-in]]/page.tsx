import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
    return (
        <div className="flex min-h-[calc(100vh-4rem)] w-full">
            {/* Left Abstract Side */}
            <div className="hidden lg:flex w-1/2 bg-black relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),rgba(255,255,255,0))]" />
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2" />

                <div className="relative z-10 glass rounded-2xl p-8 max-w-lg border border-white/5 bg-zinc-900/50 backdrop-blur-xl">
                    <div className="h-10 w-10 rounded-lg bg-white text-black flex items-center justify-center mb-6 font-bold text-lg">
                        JQ
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight text-white mb-4">
                        Master your workflow.
                    </h1>
                    <p className="text-lg text-zinc-400 leading-relaxed">
                        Experience the next generation of job processing. Real-time updates, granular control, and enterprise-grade reliability at your fingertips.
                    </p>
                </div>
            </div>

            {/* Right Form Side */}
            <div className="flex-1 flex items-center justify-center bg-background p-8">
                <SignIn
                    appearance={{
                        elements: {
                            rootBox: "w-full",
                            card: "shadow-none border border-border w-full",
                            headerTitle: "text-2xl font-bold tracking-tight",
                            headerSubtitle: "text-muted-foreground",
                            formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                            footerActionLink: "text-primary hover:text-primary/90"
                        }
                    }}
                />
            </div>
        </div>
    );
}
