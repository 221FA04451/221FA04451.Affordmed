import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp } from "lucide-react";

export function AnalyticsChart() {
  return (
    <Card className="shadow-material border border-border">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <TrendingUp className="text-primary" size={16} />
            <h3 className="text-lg font-semibold text-foreground">Click Analytics</h3>
          </div>
          <Select defaultValue="7days">
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {/* Chart placeholder */}
        <div className="h-64 bg-gradient-to-br from-primary/20 to-chart-2/20 rounded-lg flex items-center justify-center text-muted-foreground relative overflow-hidden">
          <div className="relative z-10 text-center">
            <TrendingUp size={48} className="mx-auto mb-4 opacity-60" />
            <p className="text-lg font-medium">Click Analytics Chart</p>
            <p className="text-sm opacity-80">Interactive chart showing click trends over time</p>
          </div>
          
          {/* Mock Chart Data Points */}
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
            {[20, 35, 15, 45, 30, 55, 40].map((height, index) => (
              <div
                key={index}
                className="w-2 bg-white/30 rounded-t"
                style={{ height: `${height}px` }}
              />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
