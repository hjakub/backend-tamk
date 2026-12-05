import Joi from "joi";

const maximumYear = new Date().getFullYear() + 5;

const titleRule = Joi.string().trim().min(1).max(255);
const directorRule = Joi.string().trim().min(1).max(255);
const yearRule = Joi.number().integer().min(1888).max(maximumYear);

export const movieCreateSchema = Joi.object({
  title: titleRule.required(),
  director: directorRule.required(),
  year: yearRule.required(),
}).unknown(false);

export const movieUpdateSchema = Joi.object({
  title: titleRule,
  director: directorRule,
  year: yearRule,
})
  .min(1)
  .unknown(false);