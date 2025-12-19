export const handler={
    sleep:async (data)=>{
        console.log(data.duration)
        return new Promise(res=>{setTimeout(res,data.duration)})
    },
    API_CALL: async (data) => {
        // This one handler handles ANY api-related job
        return await fetch(data.url, { method: data.method });
    },
}