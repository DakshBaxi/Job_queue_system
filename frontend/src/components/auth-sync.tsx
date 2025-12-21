"use client";

import { useAuth } from "@clerk/nextjs";
import { useEffect } from "react";

export function AuthSync() {
    const { userId, isLoaded } = useAuth();

    useEffect(() => {
        if (isLoaded) {
            if (userId) {
                localStorage.setItem("job_queue_user_id", userId);
            } else {
                localStorage.removeItem("job_queue_user_id");
            }
        }
    }, [userId, isLoaded]);

    return null;
}
