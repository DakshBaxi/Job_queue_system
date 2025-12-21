export function validate(schema) {
    return (req, res, next) => {
        console.log("Middleware - req.body:", req.body);
        console.log("Middleware - schema defined:", !!schema);
        if (!req.body) {
            return res.status(400).json({ error: "No body provided" });
        }
        console.log(req.body.type)
        const result = schema.safeParse(req.body);
        if (!result.success) {
            return res.status(400).json({
                error: result.error.errors
            });
        }
        req.body = result.data;
        next()
    }
}