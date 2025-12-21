export const handler = {
    sleep: async (data) => {
        const duration = parseInt(data?.duration || 1000);
        return new Promise(res => { setTimeout(res, duration) })
    },
  
     API_CALL: async (data) => {
    const res = await fetch(data.url, {
      method: data.method || "GET",
      headers: data.headers,
      body: data.body ? JSON.stringify(data.body) : undefined
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
  },

 
  }

