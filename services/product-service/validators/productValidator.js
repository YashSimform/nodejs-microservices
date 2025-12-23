const Joi = require('joi');

const createProductSchema = Joi.object({
  productId: Joi.string().required(),
  name: Joi.string().min(2).required(),
  description: Joi.string().optional(),
  price: Joi.number().positive().required(),
  stock: Joi.number().integer().min(0).default(0)
});

const updateProductSchema = Joi.object({
  name: Joi.string().min(2).optional(),
  description: Joi.string().optional(),
  price: Joi.number().positive().optional(),
  stock: Joi.number().integer().min(0).optional()
});

module.exports = { createProductSchema, updateProductSchema };

