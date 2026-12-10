import Joi from 'joi';

const sendNotificationSchema = Joi.object({
    title: Joi.string().required().messages({
        'string.empty': 'Notification title is required',
        'any.required': 'Notification title is a required field'
    }),
    message: Joi.string().required().messages({
        'string.empty': 'Notification message is required',
        'any.required': 'Notification message is a required field'
    })
});

export const validateSendNotification = (data) => {
    return sendNotificationSchema.validate(data, { abortEarly: false });
};
