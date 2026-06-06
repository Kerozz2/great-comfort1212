import { z } from "zod";

const requiredText = (message: string, minLength = 1) =>
  z
    .string()
    .trim()
    .min(minLength, message)
    .transform((value) => value.replace(/\s+/g, " "));

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || "");

export const contactRequestSchema = z.object({
  firstName: requiredText("First name is required"),
  lastName: requiredText("Last name is required"),
  phone: requiredText("Phone number is required", 7),
  email: z.string().trim().email("A valid email is required"),
  reason: requiredText("Reason is required", 3),
});

export const bookingSchema = z.object({
  bookingType: z.enum(["regular", "short", "special"]),
  tripType: z.enum(["round", "oneway"]),
  vehicleType: z.enum(["sedan", "suv", "van"]),
  passengers: z.coerce.number().int().min(1).max(10),
  firstName: requiredText("First name is required"),
  lastName: requiredText("Last name is required"),
  phone: requiredText("Phone number is required", 7),
  email: z.string().trim().email().optional().or(z.literal("")),
  relation: optionalText,
  pickupDate: optionalText,
  pickupTime: optionalText,
  pickupLocation: optionalText,
  dropoffAddress: optionalText,
  returnPickup: optionalText,
  returnDropoff: optionalText,
  returnDate: optionalText,
  returnTime: optionalText,
  eventName: optionalText,
  shortStartPoint: optionalText,
  shortDestination: optionalText,
  shortDistance: z.coerce.number().min(0).optional().default(0),
  totalMiles: z.coerce.number().min(0).optional().default(20),
  waitingHours: z.coerce.number().min(0).optional().default(0),
  pickupLat: optionalText,
  pickupLon: optionalText,
  dropoffLat: optionalText,
  dropoffLon: optionalText,
  routeDistanceMeters: z.coerce.number().min(0).optional().default(0),
  routeDurationSeconds: z.coerce.number().min(0).optional().default(0),
  specialRequests: optionalText,
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type ContactRequestInput = z.infer<typeof contactRequestSchema>;
