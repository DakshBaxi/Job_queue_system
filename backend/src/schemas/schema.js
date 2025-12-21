import {z} from "zod"

export const createJobSchema = z.object({
      type: z.enum(["sleep", "API_CALL"]),
      payload: z.record(z.any())
}) 
