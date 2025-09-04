import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, CreateUrlRequest } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export function useUrls() {
  return useQuery({
    queryKey: ["/api/urls"],
    queryFn: () => api.urls.getAll(),
  });
}

export function useUrl(id: string) {
  return useQuery({
    queryKey: ["/api/urls", id],
    queryFn: () => api.urls.getById(id),
    enabled: !!id,
  });
}

export function useUrlAnalytics(id: string) {
  return useQuery({
    queryKey: ["/api/urls", id, "analytics"],
    queryFn: () => api.urls.getAnalytics(id),
    enabled: !!id,
  });
}

export function useCreateUrl() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: (data: CreateUrlRequest) => api.urls.create(data),
    onSuccess: (newUrl) => {
      queryClient.invalidateQueries({ queryKey: ["/api/urls"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success!",
        description: "Short URL created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create URL",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteUrl() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: (id: string) => api.urls.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/urls"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success!",
        description: "URL deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete URL",
        variant: "destructive",
      });
    },
  });
}

export function useRedirectUrl() {
  return useMutation({
    mutationFn: (shortCode: string) => api.urls.redirect(shortCode),
  });
}

export function useStats() {
  return useQuery({
    queryKey: ["/api/stats"],
    queryFn: () => api.stats.getDashboard(),
  });
}
