const { z } = require('zod');

const createOrderSchema = z.object({
  listing_id: z
    .string({ required_error: 'listing_id is required' })
    .uuid('listing_id must be a valid UUID'),
  requirements: z
    .string({ required_error: 'Requirements are required' })
    .min(10, 'Requirements must be at least 10 characters')
    .max(2000, 'Requirements must be at most 2000 characters')
    .trim(),
});

const updateOrderStatusSchema = z.object({
  status: z.enum(['approved', 'rejected', 'completed'], {
    errorMap: () => ({
      message: "Status must be one of: 'approved', 'rejected', 'completed'",
    }),
  }),
  admin_notes: z
    .string()
    .trim()
    .optional(),
});

module.exports = { createOrderSchema, updateOrderStatusSchema };
