import { z } from 'zod';

export const productDetailsSchema = z.object({
  title: z.string().nullable().optional().describe('The full title of the product'),
  // Allow null for price, defaulting to 0 if missing to prevent crashes
  price: z.number().nullable().optional().transform(val => val ?? 0).describe('The current price of the product numbers only'),
  currency: z.string().nullable().optional().transform(val => val || 'INR').describe('Currency code'),
  imageUrl: z.string().nullable().optional().describe('URL of the main product image'),
  availability: z.boolean().nullable().optional().default(true).describe('Whether the product is in stock'),
  rating: z.number().nullable().optional(),
  reviewCount: z.number().nullable().optional(),
});

export type AIProductDetails = z.infer<typeof productDetailsSchema>;

export const searchResultSchema = z.object({
  results: z.array(z.object({
    title: z.string(),
    price: z.number(),
    url: z.string(),
    storeName: z.string(),
  })).describe('List of products found on other stores'),
});
