export const handler = {
    sleep: async (data) => {
        const duration = parseInt(data?.duration || 1000);
        return new Promise(res => { setTimeout(res, duration) })
    },
    API_CALL: async (data) => {
        // This one handler handles ANY api-related job
        return await fetch(data.url, { method: data.method });
    },
}