import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
    return (
        <div className="flex min-h-[calc(100vh-4rem)] w-full">
            {/* Left Abstract Side */}
            <div className="hidden lg:flex w-1/2 bg-black relative overflow-hidden items-center justify-center p-12">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(50,50,50,0.5),rgba(0,0,0,1))]" />

                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/10 rounded-full blur-[120px]" />

                <div className="relative z-10 glass rounded-2xl p-8 max-w-lg border border-white/5 bg-zinc-900/50 backdrop-blur-xl">
                    <div className="h-10 w-10 rounded-lg bg-white text-black flex items-center justify-center mb-6 font-bold text-lg">
                        JQ
                    </div>
                    <h1 className="text-4xl font-bold tracking-tight text-white mb-4">
                        Join the revolution.
                    </h1>
                    <p className="text-lg text-zinc-400 leading-relaxed">
                        Scale your background processing infrastructure with ease. Create an account today and start scheduling jobs in seconds.
                    </p>
                </div>
            </div>

            {/* Right Form Side */}
            <div className="flex-1 flex items-center justify-center bg-background p-8">
                <SignUp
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
