import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateUrl } from "@/hooks/use-urls";
import { Plus, X } from "lucide-react";

const formSchema = z.object({
  originalUrl: z.string().url("Must be a valid URL"),
  shortCode: z.string().regex(/^[a-zA-Z0-9-_]*$/, "Only alphanumeric characters, hyphens, and underscores allowed").optional().or(z.literal("")),
  validityMinutes: z.number().min(1).max(43200).optional(),
  tags: z.string().optional(),
  trackClicks: z.boolean().default(true),
});

type FormData = z.infer<typeof formSchema>;

interface CreateLinkModalProps {
  children: React.ReactNode;
}

export function CreateLinkModal({ children }: CreateLinkModalProps) {
  const [open, setOpen] = useState(false);
  const createUrl = useCreateUrl();
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      originalUrl: "",
      shortCode: "",
      validityMinutes: 30,
      tags: "",
      trackClicks: true,
    },
  });

  const onSubmit = async (data: FormData) => {
    const tags = data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined;
    
    await createUrl.mutateAsync({
      originalUrl: data.originalUrl,
      shortCode: data.shortCode || undefined,
      validityMinutes: data.validityMinutes || 30,
      tags,
    });
    
    form.reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Create Short URL
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
              data-testid="button-close-modal"
            >
              <X size={16} />
            </Button>
          </DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="originalUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Original URL *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/very-long-url"
                      {...field}
                      data-testid="input-modal-original-url"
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
                  <FormLabel>Custom Shortcode</FormLabel>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-muted-foreground text-sm font-mono">
                      quicklink.app/
                    </span>
                    <FormControl>
                      <Input
                        placeholder="custom-code"
                        className="pl-24 font-mono"
                        {...field}
                        data-testid="input-modal-shortcode"
                      />
                    </FormControl>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Leave empty for auto-generated code
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-2 gap-4">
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
                        data-testid="input-modal-validity"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="marketing, social"
                        {...field}
                        data-testid="input-modal-tags"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="trackClicks"
              render={({ field }) => (
                <FormItem className="flex items-center space-x-3">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="checkbox-track-clicks"
                    />
                  </FormControl>
                  <FormLabel className="text-sm">Enable click tracking</FormLabel>
                </FormItem>
              )}
            />
            
            <div className="flex space-x-3 pt-4">
              <Button 
                type="button" 
                variant="outline"
                className="flex-1"
                onClick={() => setOpen(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 shadow-material"
                disabled={createUrl.isPending}
                data-testid="button-submit"
              >
                {createUrl.isPending ? "Creating..." : "Create Link"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
