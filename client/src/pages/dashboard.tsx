import { CreateUrlForm } from "@/components/forms/create-url-form";
import { StatsCards } from "@/components/stats/stats-cards";
import { AnalyticsChart } from "@/components/charts/analytics-chart";
import { LinksTable } from "@/components/tables/links-table";
import { CreateLinkModal } from "@/components/modals/create-link-modal";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Dashboard</h2>
              <p className="text-muted-foreground">
                Manage your shortened URLs and view analytics
              </p>
            </div>
            <CreateLinkModal>
              <Button 
                className="shadow-material flex items-center space-x-2"
                data-testid="button-create-short-url"
              >
                <Plus size={16} />
                <span>Create Short URL</span>
              </Button>
            </CreateLinkModal>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto p-6">
          {/* Stats Cards */}
          <div className="mb-8">
            <StatsCards />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Quick Create Form */}
            <div className="lg:col-span-1">
              <CreateUrlForm />
            </div>
            
            {/* Analytics Chart */}
            <div className="lg:col-span-2">
              <AnalyticsChart />
            </div>
          </div>

          {/* Recent Links Table */}
          <LinksTable />
        </main>
      </div>
    </div>
  );
}
