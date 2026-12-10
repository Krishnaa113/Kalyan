import Joi from 'joi';

const marketSchema = Joi.object({
    name: Joi.string().trim().required().messages({
        'string.empty': 'Market name is required',
        'any.required': 'Market name is a required field'
    }),
    nameHindi: Joi.string().allow('').optional(),
    description: Joi.string().allow('').optional(),
    sourceId: Joi.number().optional(),
    openTime: Joi.string().required().messages({
        'string.empty': 'Open time is required',
        'any.required': 'Open time is a required field'
    }),
    closeTime: Joi.string().required().messages({
        'string.empty': 'Close time is required',
        'any.required': 'Close time is a required field'
    }),
    status: Joi.boolean().optional(),
    isClosed: Joi.boolean().optional(),
    isStarline: Joi.boolean().optional(),
    displayGroup: Joi.string().valid('home', 'disawar', 'starline').optional(),
    marketType: Joi.string().valid('KalyanBoss', 'Others').optional(),
    gamesAllowed: Joi.array().items(Joi.string()).optional(),
    dayConfiguration: Joi.object().optional(),
    openResult: Joi.string().allow(null, '').optional(),
    closeResult: Joi.string().allow(null, '').optional(),
    jodiResult: Joi.string().allow(null, '').optional()
});

const updateMarketSchema = Joi.object({
    openTime: Joi.string().optional(),
    closeTime: Joi.string().optional(),
    gamesAllowed: Joi.array().items(Joi.string()).optional(),
    displayGroup: Joi.string().valid('home', 'disawar', 'starline').optional(),
    status: Joi.boolean().optional(),
    isClosed: Joi.boolean().optional(),
    dayConfiguration: Joi.object().optional(),
    name: Joi.string().trim().optional(),
    nameHindi: Joi.string().allow('').optional(),
    description: Joi.string().allow('').optional(),
    isStarline: Joi.boolean().optional(),
}).min(1);

export const validateMarket = (data) => {
    return marketSchema.validate(data, { abortEarly: false, allowUnknown: true });
};

export const validateMarketUpdate = (data) => {
    return updateMarketSchema.validate(data, { abortEarly: false, stripUnknown: true });
};
