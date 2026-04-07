// @ts-nocheck
// TODO: Remove @ts-nocheck and fix errors
"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { processUserQuery, type ProcessedQueryOutput } from '@/lib/actions';
import { ResponseDisplay } from './response-display';
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  query: z.string().min(10, "Query must be at least 10 characters long.").max(2000, "Query must be at most 2000 characters long."),
});

export function VakilAssistPageContent() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ProcessedQueryOutput | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      query: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null); // Clear previous results
    try {
      const response = await processUserQuery(values.query);
      setResult(response);
      if (response.error) {
        toast({
          variant: "destructive",
          title: "Error",
          description: response.error,
        });
      }
    } catch (error: any) {
      console.error("Submission error:", error);
      const errorMessage = error.message || "An unexpected error occurred. Please try again.";
      setResult({ category: null, explanation: null, justification: null, error: errorMessage });
      toast({
        variant: "destructive",
        title: "Submission Failed",
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-8 w-full">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 p-6 bg-card shadow-lg rounded-xl">
          <FormField
            control={form.control}
            name="query"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-lg font-semibold text-primary">Enter your legal query:</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="e.g., What are the procedures for filing an FIR for theft?"
                    className="min-h-[120px] resize-none text-base focus:ring-accent focus:border-accent"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button 
            type="submit" 
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg py-3 rounded-lg shadow-md transition-transform duration-150 hover:scale-105 active:scale-95"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Processing...
              </>
            ) : (
              "Ask VAKIL"
            )}
          </Button>
        </form>
      </Form>

      <ResponseDisplay result={result} isLoading={isLoading} />
    </div>
  );
}
