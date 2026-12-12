import { z } from 'zod';

const currencyEnum = z.enum(['BOB', 'USD', 'PEN', 'ARS', 'CLP', 'MXN', 'COP']);
const storeStatusEnum = z.enum(['ACTIVE', 'EXPIRED', 'SUSPENDED', 'DRAFT']);

export const planFormSchema = z.object({
  name: z.string().trim().min(2, 'Nombre requerido (mín. 2 caracteres).').max(80),
  description: z.string().trim().max(400).optional(),
  priceAmount: z.coerce.number().min(0, 'El precio no puede ser negativo.'),
  currency: currencyEnum,
  durationDays: z.coerce.number().int().min(1, 'Mínimo 1 día.').max(3650),
  maxProducts: z.coerce.number().int().min(1, 'Mínimo 1 producto.').max(50000),
  maxImagesPerProduct: z.coerce.number().int().min(1).max(15),
  allowCustomTheme: z.boolean(),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
});

export type PlanFormValues = z.infer<typeof planFormSchema>;

export const createStoreSchema = z.object({
  storeName: z.string().trim().min(2, 'Nombre de tienda requerido.').max(100),
  slug: z.string().trim().max(64).optional(),
  description: z.string().trim().max(500).optional(),
  currency: currencyEnum,
  whatsappNumber: z.string().trim().max(30).optional(),
  address: z.string().trim().max(200).optional(),
  status: storeStatusEnum,
  planId: z.string().uuid('Selecciona un plan de alojamiento.'),
  expiresAt: z.string().optional(),
  notes: z.string().trim().max(300).optional(),
  ownerFullName: z.string().trim().min(2, 'Nombre del vendedor requerido.').max(100),
  ownerEmail: z.string().trim().email('Correo electrónico del vendedor inválido.'),
  ownerPassword: z
    .string()
    .min(8, 'Mínimo 8 caracteres.')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
      'Debe incluir mayúscula, minúscula y número.',
    ),
  ownerPhone: z.string().trim().max(30).optional(),
});

export type CreateStoreFormValues = z.infer<typeof createStoreSchema>;

export const editStoreSchema = z.object({
  name: z.string().trim().min(2, 'Nombre requerido.').max(100),
  slug: z.string().trim().min(3, 'Mínimo 3 caracteres.').max(64),
  description: z.string().trim().max(500).optional(),
  currency: currencyEnum,
  whatsappNumber: z.string().trim().max(30).optional(),
  address: z.string().trim().max(200).optional(),
  status: storeStatusEnum,
  expiresAt: z.string().min(1, 'Fecha de vigencia requerida.'),
  ownerFullName: z.string().trim().min(2, 'Nombre requerido.').max(100),
  ownerIsActive: z.boolean(),
});

export type EditStoreFormValues = z.infer<typeof editStoreSchema>;

export const assignPlanSchema = z.object({
  planId: z.string().uuid('Selecciona un plan.'),
  extendFromCurrentExpiry: z.boolean(),
  customExpiresAt: z.string().optional(),
  notes: z.string().trim().max(300).optional(),
});

export type AssignPlanFormValues = z.infer<typeof assignPlanSchema>;
