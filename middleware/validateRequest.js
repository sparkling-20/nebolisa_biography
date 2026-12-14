
const validateRequest = (schema) => {
    return (req, res, next) => {

        const { error } = schema.validate(req.body);

        if (error) {
            let message = error.details[0].message;

            if (error.details[0].type === "string.min") {
                message = "Minimum of 5 characters required.";
            }

            return res.status(400).json({
                success: false,
                message
            });
        }

        next();
    };
};

module.exports = validateRequest;

