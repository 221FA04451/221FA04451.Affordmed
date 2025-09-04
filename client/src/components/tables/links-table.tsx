import { useState } from "react";
import { useUrls, useDeleteUrl, useRedirectUrl } from "@/hooks/use-urls";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { type Url } from "@shared/schema";
import { 
  List, 
  Search, 
  RefreshCw, 
  Copy, 
  BarChart3, 
  Edit, 
  Trash2,
  CheckCircle,
  Clock,
  XCircle
} from "lucide-react";
import { format } from "date-fns";

export function LinksTable() {
  const [searchTerm, setSearchTerm] = useState("");
  const { data: urls, isLoading, refetch } = useUrls();
  const deleteUrl = useDeleteUrl();
  const redirectUrl = useRedirectUrl();
  const { toast } = useToast();

  const filteredUrls = urls?.filter((url: Url) => 
    url.originalUrl.toLowerCase().includes(searchTerm.toLowerCase()) ||
    url.shortCode.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const copyToClipboard = async (shortCode: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${shortCode}`);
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

  const handleRedirect = async (shortCode: string) => {
    try {
      const result = await redirectUrl.mutateAsync(shortCode);
      window.open(result.originalUrl, '_blank');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to redirect - URL may be expired or invalid",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (url: Url) => {
    const now = new Date();
    const expiresAt = new Date(url.expiresAt);
    
    if (!url.isActive || expiresAt <= now) {
      return (
        <Badge variant="destructive" className="text-xs">
          <XCircle size={12} className="mr-1" />
          Expired
        </Badge>
      );
    }
    
    const timeUntilExpiry = expiresAt.getTime() - now.getTime();
    const minutesUntilExpiry = Math.floor(timeUntilExpiry / (1000 * 60));
    
    if (minutesUntilExpiry <= 60) {
      return (
        <Badge variant="secondary" className="text-xs bg-chart-3/10 text-chart-3">
          <Clock size={12} className="mr-1" />
          Expires in {minutesUntilExpiry}m
        </Badge>
      );
    }
    
    return (
      <Badge variant="secondary" className="text-xs bg-chart-2/10 text-chart-2">
        <CheckCircle size={12} className="mr-1" />
        Active
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <Card className="shadow-material border border-border">
        <div className="p-6 space-y-4">
          <Skeleton className="h-8 w-48" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="shadow-material border border-border">
      <div className="px-6 py-4 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <List className="text-primary" size={16} />
            <h3 className="text-lg font-semibold text-foreground">Recent Links</h3>
          </div>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search links..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-64"
                data-testid="input-search-links"
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              data-testid="button-refresh-links"
            >
              <RefreshCw size={16} />
            </Button>
          </div>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        {filteredUrls.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            <List size={48} className="mx-auto mb-4 opacity-50" />
            <p>No URLs found</p>
            {searchTerm && <p className="text-sm">Try adjusting your search terms</p>}
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-muted/50">
              <tr>
                <th className="text-left py-3 px-6 font-medium text-foreground">Short URL</th>
                <th className="text-left py-3 px-6 font-medium text-foreground">Original URL</th>
                <th className="text-left py-3 px-6 font-medium text-foreground">Clicks</th>
                <th className="text-left py-3 px-6 font-medium text-foreground">Status</th>
                <th className="text-left py-3 px-6 font-medium text-foreground">Created</th>
                <th className="text-left py-3 px-6 font-medium text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredUrls.map((url: Url) => (
                <tr 
                  key={url.id} 
                  className="hover:bg-muted/30 transition-colors"
                  data-testid={`row-url-${url.id}`}
                >
                  <td className="py-3 px-6">
                    <div className="flex items-center space-x-2">
                      <code className="bg-muted px-2 py-1 rounded text-sm font-mono text-primary">
                        {url.shortCode}
                      </code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(url.shortCode)}
                        data-testid={`button-copy-${url.shortCode}`}
                      >
                        <Copy size={12} />
                      </Button>
                    </div>
                  </td>
                  <td className="py-3 px-6">
                    <div 
                      className="max-w-xs truncate text-muted-foreground cursor-pointer hover:text-foreground"
                      title={url.originalUrl}
                      onClick={() => handleRedirect(url.shortCode)}
                      data-testid={`link-original-${url.id}`}
                    >
                      {url.originalUrl}
                    </div>
                  </td>
                  <td className="py-3 px-6">
                    <span 
                      className="font-medium text-foreground"
                      data-testid={`text-clicks-${url.id}`}
                    >
                      {url.clicks}
                    </span>
                  </td>
                  <td className="py-3 px-6">
                    {getStatusBadge(url)}
                  </td>
                  <td className="py-3 px-6 text-muted-foreground">
                    {format(new Date(url.createdAt), 'MMM d, HH:mm')}
                  </td>
                  <td className="py-3 px-6">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-primary hover:text-primary/80"
                        data-testid={`button-analytics-${url.id}`}
                      >
                        <BarChart3 size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground hover:text-foreground"
                        data-testid={`button-edit-${url.id}`}
                      >
                        <Edit size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive/80"
                        onClick={() => deleteUrl.mutate(url.id)}
                        disabled={deleteUrl.isPending}
                        data-testid={`button-delete-${url.id}`}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      
      <div className="px-6 py-4 border-t border-border">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>Showing {filteredUrls.length} of {urls?.length || 0} links</span>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm" disabled>
              Next
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
