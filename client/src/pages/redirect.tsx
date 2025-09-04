import { useEffect } from "react";
import { useParams } from "wouter";
import { useRedirectUrl } from "@/hooks/use-urls";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ExternalLink, AlertCircle, Loader2 } from "lucide-react";

export default function Redirect() {
  const { shortCode } = useParams();
  const redirectUrl = useRedirectUrl();

  useEffect(() => {
    if (shortCode) {
      redirectUrl.mutate(shortCode, {
        onSuccess: (data) => {
          // Redirect to the original URL
          window.location.href = data.originalUrl;
        },
      });
    }
  }, [shortCode]);

  if (redirectUrl.isPending) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <h1 className="text-xl font-bold text-foreground mb-2">
              Redirecting...
            </h1>
            <p className="text-muted-foreground">
              Please wait while we redirect you to your destination.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (redirectUrl.isError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-4" />
            <h1 className="text-xl font-bold text-foreground mb-2">
              URL Not Found
            </h1>
            <p className="text-muted-foreground mb-4">
              The short URL you're looking for doesn't exist or has expired.
            </p>
            <div className="space-y-2">
              <Link href="/">
                <Button className="w-full">
                  Go to Dashboard
                </Button>
              </Link>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => window.history.back()}
              >
                Go Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (redirectUrl.isSuccess) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <ExternalLink className="h-8 w-8 text-primary mx-auto mb-4" />
            <h1 className="text-xl font-bold text-foreground mb-2">
              Redirecting to External Site
            </h1>
            <p className="text-muted-foreground mb-4">
              You will be redirected to:
            </p>
            <p className="font-mono text-sm bg-muted p-2 rounded mb-4 break-all">
              {redirectUrl.data.originalUrl}
            </p>
            <Button
              onClick={() => window.location.href = redirectUrl.data.originalUrl}
              className="w-full"
            >
              <ExternalLink size={16} className="mr-2" />
              Continue to Destination
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
