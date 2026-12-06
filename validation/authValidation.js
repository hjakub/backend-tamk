import Joi from "joi";

const emailRule = Joi.string().trim().email().max(255).required();
const passwordRule = Joi.string().min(6).max(128).required();

export const registerSchema = Joi.object({
  email: emailRule,
  password: passwordRule,
}).unknown(false);

export const loginSchema = Joi.object({
  email: emailRule,
  password: passwordRule,
}).unknown(false);