import Joi from 'joi';

const adminSchema = Joi.object({
    name: Joi.string().min(3).max(50).required().messages({
        'string.empty': 'Name is required',
        'string.min': 'Name must be at least 3 characters long',
        'string.max': 'Name cannot be longer than 50 characters'
    }),
    email: Joi.string().email().required().messages({
        'string.email': 'Please enter a valid email',
        'string.empty': 'Email is required'
    }),
    password: Joi.string().min(6).required().messages({
        'string.min': 'Password must be at least 6 characters long',
        'string.empty': 'Password is required'
    }),
    phone: Joi.string().pattern(/^[0-9]+$/).min(10).max(15).required().messages({
        'string.pattern.base': 'Phone number must contain only digits',
        'string.min': 'Phone number must be at least 10 digits',
        'string.max': 'Phone number cannot exceed 15 digits',
        'string.empty': 'Phone number is required'
    }),
    permissions: Joi.array().optional().default([]),
    userType: Joi.string().valid('SuperAdmin', 'Admin').optional(),
    status: Joi.string().valid('Active', 'Inactive').optional(),
    disable: Joi.boolean().optional(),
    image: Joi.any().optional()
});

export const validateAdmin = (data) => {
    return adminSchema.validate(data, { abortEarly: false, allowUnknown: true });
};

export const validateAdminUpdate = (data) => {
    const updateSchema = adminSchema.fork([
        'name', 'email', 'password', 'phone', 'permissions', 'userType', 'status', 'disable', 'image'
    ], (schema) => schema.optional());
    
    return updateSchema.validate(data, { abortEarly: false, allowUnknown: true });
};
