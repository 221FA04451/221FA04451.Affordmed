import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Link as LinkIcon, 
  Settings, 
  Gauge, 
  User 
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: Gauge },
  { name: "My Links", href: "/links", icon: LinkIcon },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <nav className="w-64 bg-card shadow-lg flex-shrink-0 border-r border-border">
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <LinkIcon className="text-primary-foreground" size={16} />
          </div>
          <h1 className="text-xl font-bold text-foreground">QuickLink</h1>
        </div>
        
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-md font-medium transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent"
                  )}
                  data-testid={`nav-${item.name.toLowerCase().replace(' ', '-')}`}
                >
                  <Icon size={16} />
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      
      <div className="absolute bottom-0 w-64 p-6 border-t border-border">
        <div className="flex items-center space-x-3 text-sm text-muted-foreground">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
            <User size={12} />
          </div>
          <div>
            <div className="font-medium text-foreground">User Demo</div>
            <div className="text-xs">Pre-authorized</div>
          </div>
        </div>
      </div>
    </nav>
  );
}
