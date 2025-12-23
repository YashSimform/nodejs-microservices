const Joi = require('joi');

const createUserSchema = Joi.object({
  userId: Joi.string().required(),
  email: Joi.string().email().required(),
  name: Joi.string().min(2).required()
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(2).optional(),
  profile: Joi.object({
    bio: Joi.string().optional(),
    avatar: Joi.string().optional()
  }).optional()
});

module.exports = { createUserSchema, updateUserSchema };

