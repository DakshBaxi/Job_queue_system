const API_BASE = "http://localhost:5000/api"; // Proxy will handle this or absolute URL
import axios from "axios"
export const fetcher = async (url: string) => {
    const userId = localStorage.getItem("job_queue_user_id");
    if (!userId) {
        throw new Error("Unauthorized");
    }
    const res = await fetch(API_BASE + url, {
        headers: {
            "X-USER-ID": userId,
        },
    });
    if (!res.ok) {
        const error = await res.json().catch(() => ({}));
        throw new Error(error.error || "An error occurred");
    }
    return res.json();
};

export const api = {
    createJob: async (type: string, payload: any) => {
        const userId = localStorage.getItem("job_queue_user_id");
        if (!userId) throw new Error("Unauthorized");
        console.log(userId)
        const res = await axios.post("http://localhost:5000/api/jobs",
        {type,payload },
        {
    headers: {
      'Content-Type': 'application/json',
      'x-user-id':userId
    }
  }
    )
    return res.data


        // const res = await fetch(`${API_BASE}/jobs`, {
        //     method: "POST",
        //     headers: {
        //         "Content-Type": "application/json",
        //         "X-USER-ID": userId,
        //     },
        //     body: JSON.stringify({ type, payload }),
        // });
        // console.log(res)
        // if (!res.ok) throw new Error("Failed to create job");
        // return res.json();
    },

    retryJob: async (id: string) => {
        const userId = localStorage.getItem("job_queue_user_id");
        if (!userId) throw new Error("Unauthorized");

        const res = await fetch(`${API_BASE}/jobs/${id}/retry`, {
            method: "POST",
            headers: { "X-USER-ID": userId },
        });
        if (!res.ok) throw new Error("Failed to retry job");
        return res.json();
    },

    cancelJob: async (id: string) => {
        const userId = localStorage.getItem("job_queue_user_id");
        if (!userId) throw new Error("Unauthorized");

        const res = await fetch(`${API_BASE}/jobs/${id}/cancel`, {
            method: "POST",
            headers: { "X-USER-ID": userId },
        });
        if (!res.ok) throw new Error("Failed to cancel job");
        return res.json();
    }
};
