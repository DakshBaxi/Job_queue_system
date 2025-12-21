import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export function useAuth() {
    const [userId, setUserId] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const id = localStorage.getItem("job_queue_user_id");
        setUserId(id);
        setLoading(false);
    }, []);

    const login = (id: string) => {
        localStorage.setItem("job_queue_user_id", id);
        setUserId(id);
        router.push("/dashboard");
    };

    const logout = () => {
        localStorage.removeItem("job_queue_user_id");
        setUserId(null);
        router.push("/");
    };

    return { userId, loading, login, logout };
}
