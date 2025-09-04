import { useStats } from "@/hooks/use-urls";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { 
  Link as LinkIcon, 
  MousePointer, 
  CheckCircle, 
  Percent,
  TrendingUp,
  TrendingDown
} from "lucide-react";

export function StatsCards() {
  const { data: stats, isLoading } = useStats();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-12 w-12 rounded-lg" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Total Links",
      value: stats?.totalLinks || 0,
      change: "+12%",
      trending: "up" as const,
      icon: LinkIcon,
      bgColor: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      title: "Total Clicks",
      value: stats?.totalClicks || 0,
      change: "+23%",
      trending: "up" as const,
      icon: MousePointer,
      bgColor: "bg-chart-2/10",
      iconColor: "text-chart-2",
    },
    {
      title: "Active Links",
      value: stats?.activeLinks || 0,
      change: "-3%",
      trending: "down" as const,
      icon: CheckCircle,
      bgColor: "bg-chart-2/10",
      iconColor: "text-chart-2",
    },
    {
      title: "Click Rate",
      value: `${stats?.clickRate || 0}%`,
      change: "+5.2%",
      trending: "up" as const,
      icon: Percent,
      bgColor: "bg-chart-4/10",
      iconColor: "text-chart-4",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card) => {
        const Icon = card.icon;
        const TrendIcon = card.trending === "up" ? TrendingUp : TrendingDown;
        
        return (
          <Card key={card.title} className="shadow-material border border-border">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">
                    {card.title}
                  </p>
                  <p 
                    className="text-3xl font-bold text-foreground mt-1"
                    data-testid={`stat-${card.title.toLowerCase().replace(' ', '-')}`}
                  >
                    {card.value}
                  </p>
                  <p className={cn(
                    "text-sm mt-2 flex items-center",
                    card.trending === "up" ? "text-chart-2" : "text-chart-3"
                  )}>
                    <TrendIcon size={12} className="mr-1" />
                    <span>{card.change}</span>
                  </p>
                </div>
                <div className={cn(
                  "w-12 h-12 rounded-lg flex items-center justify-center",
                  card.bgColor
                )}>
                  <Icon className={card.iconColor} size={20} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
