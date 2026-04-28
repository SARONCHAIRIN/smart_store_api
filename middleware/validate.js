const Joi = require('joi');

const categorySchema = Joi.object({
    name: Joi.string().max(100).required(),
    description: Joi.string().allow(null, '').optional(),
    image: Joi.string().max(255).uri().allow(null, '').optional(),
});

const categoryUpdateSchema = Joi.object({
    name: Joi.string().max(100).optional(),
    description: Joi.string().allow(null, '').optional(),
    image: Joi.string().max(255).uri().allow(null, '').optional(),
}).min(1);

const validate = (schema) => (req, res, next) => {
    const { error } = schema.validate(req.body, { abortEarly: false });
    if (error) {
        return res.status(400).json({
            success: false,
            message: 'Validation error',
            errors: error.details.map((d) => d.message),
        });
    }
    next();
};

module.exports = {
    validateCreate: validate(categorySchema),
    validateUpdate: validate(categoryUpdateSchema),
};