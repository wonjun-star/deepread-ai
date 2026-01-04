import { z } from "zod";
import { generateResponseSchema, generateRequestSchema } from "./schema";

export const errorSchemas = {
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  generate: {
    method: 'POST' as const,
    path: '/api/generate',
    input: generateRequestSchema,
    responses: {
      200: generateResponseSchema,
      500: errorSchemas.internal,
    },
  },
};
