import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateUrl } from "@/hooks/use-urls";
import { Plus } from "lucide-react";

const formSchema = z.object({
  originalUrl: z.string().url("Must be a valid URL"),
  shortCode: z.string().regex(/^[a-zA-Z0-9-_]*$/, "Only alphanumeric characters, hyphens, and underscores allowed").optional().or(z.literal("")),
  validityMinutes: z.number().min(1).max(43200).optional(),
});

type FormData = z.infer<typeof formSchema>;

export function CreateUrlForm() {
  const createUrl = useCreateUrl();
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      originalUrl: "",
      shortCode: "",
      validityMinutes: 30,
    },
  });

  const onSubmit = async (data: FormData) => {
    await createUrl.mutateAsync({
      originalUrl: data.originalUrl,
      shortCode: data.shortCode || undefined,
      validityMinutes: data.validityMinutes || 30,
    });
    
    form.reset();
  };

  return (
    <Card className="shadow-material border border-border">
      <CardContent className="p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Plus className="text-primary" size={16} />
          <h3 className="text-lg font-semibold text-foreground">Quick Create</h3>
        </div>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="originalUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Original URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/very-long-url"
                      {...field}
                      data-testid="input-original-url"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="shortCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Custom Shortcode (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="my-custom-code"
                      className="font-mono"
                      {...field}
                      data-testid="input-shortcode"
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Alphanumeric characters only
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="validityMinutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Validity (minutes)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="30"
                      min="1"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                      data-testid="input-validity"
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Default: 30 minutes
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button 
              type="submit" 
              className="w-full shadow-material"
              disabled={createUrl.isPending}
              data-testid="button-create-url"
            >
              {createUrl.isPending ? "Creating..." : "Create Short URL"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
