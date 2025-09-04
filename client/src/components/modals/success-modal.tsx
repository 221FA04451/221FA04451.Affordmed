import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, Copy, BarChart3 } from "lucide-react";

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  shortUrl: string;
  shortCode: string;
}

export function SuccessModal({ isOpen, onClose, shortUrl, shortCode }: SuccessModalProps) {
  const { toast } = useToast();

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      toast({
        title: "Copied!",
        description: "Short URL copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to copy URL",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-chart-2/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="text-chart-2" size={32} />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Short URL Created!
          </h3>
          <p className="text-muted-foreground mb-4">
            Your shortened URL is ready to use.
          </p>
          
          <div className="bg-muted rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between">
              <code 
                className="text-primary font-mono text-sm"
                data-testid="text-created-url"
              >
                {shortUrl}
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyToClipboard}
                data-testid="button-copy-created-url"
              >
                <Copy size={16} />
              </Button>
            </div>
          </div>
          
          <div className="flex space-x-3">
            <Button 
              variant="outline"
              className="flex-1"
              onClick={onClose}
              data-testid="button-close-success"
            >
              Close
            </Button>
            <Button 
              className="flex-1"
              onClick={onClose}
              data-testid="button-view-analytics"
            >
              <BarChart3 size={16} className="mr-2" />
              View Analytics
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
