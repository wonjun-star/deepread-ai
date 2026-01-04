import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { generateRequestSchema, generateResponseSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

type GenerateResponse = z.infer<typeof generateResponseSchema>;

export function useGeneratePractice() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      // Validate empty request payload if needed, though here it's just {}
      const requestData = generateRequestSchema.parse({});
      
      const res = await fetch(api.generate.path, {
        method: api.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestData),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 500) {
           // Handle known error schema if possible, or generic
           throw new Error("Failed to generate content. The AI service might be busy.");
        }
        throw new Error("An unexpected error occurred");
      }

      const data = await res.json();
      return generateResponseSchema.parse(data);
    },
    onError: (error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
