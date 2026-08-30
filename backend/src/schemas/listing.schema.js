const { z } = require('zod');

const createListingSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .min(3, 'Title must be at least 3 characters')
    .max(255, 'Title must be at most 255 characters')
    .trim(),
  description: z
    .string({ required_error: 'Description is required' })
    .min(10, 'Description must be at least 10 characters')
    .trim(),
  category: z
    .string({ required_error: 'Category is required' })
    .min(1, 'Category is required')
    .trim(),
  price: z
    .number({ required_error: 'Price is required', invalid_type_error: 'Price must be a number' })
    .positive('Price must be greater than 0'),
  website_url: z
    .string({ required_error: 'Website URL is required' })
    .url('Must be a valid URL'),
  domain_authority: z
    .number({ invalid_type_error: 'Domain authority must be a number' })
    .int('Domain authority must be an integer')
    .min(0, 'Domain authority must be between 0 and 100')
    .max(100, 'Domain authority must be between 0 and 100')
    .optional(),
  domain_rating: z
    .number({ invalid_type_error: 'Domain rating must be a number' })
    .int('Domain rating must be an integer')
    .min(0, 'Domain rating must be between 0 and 100')
    .max(100, 'Domain rating must be between 0 and 100')
    .optional(),
  delivery_time_days: z
    .number({ invalid_type_error: 'Delivery time must be a number' })
    .int('Delivery time must be an integer')
    .positive('Delivery time must be greater than 0')
    .optional(),
});

const updateListingSchema = createListingSchema.partial();

module.exports = { createListingSchema, updateListingSchema };
