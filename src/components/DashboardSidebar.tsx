import { LayoutDashboard, Upload, Network, FileText, Eye, Settings, Shield } from "lucide-react";

interface DashboardSidebarProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  userRole: string;
}

export function DashboardSidebar({ currentPage, onNavigate, userRole }: DashboardSidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Code', icon: Upload },
    { id: 'uml', label: 'Text-to-UML', icon: Network },
    { id: 'srs', label: 'SRS Generator', icon: FileText },
    { id: 'visualization', label: 'Visualization', icon: Eye },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  if (userRole === 'Admin') {
    menuItems.push({ id: 'admin', label: 'Admin Panel', icon: Shield });
  }

  return (
    <div className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <div className="p-6">
        <h2 className="text-sm text-gray-500 mb-4">WORKSPACE</h2>
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
