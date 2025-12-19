import { Button } from "./ui/button";
import { Brain } from "lucide-react";

interface NavbarProps {
  isLoggedIn: boolean;
  onNavigate: (page: string) => void;
  onLogout?: () => void;
}

export function Navbar({ isLoggedIn, onNavigate, onLogout }: NavbarProps) {
  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate('home')}>
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-2 rounded-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl">NDEX</span>
          </div>
          
          <div className="flex items-center gap-6">
            <button 
              onClick={() => onNavigate('home')}
              className="text-gray-700 hover:text-blue-600 transition-colors"
            >
              Home
            </button>
            <button 
              onClick={() => onNavigate('features')}
              className="text-gray-700 hover:text-blue-600 transition-colors"
            >
              Features
            </button>
            <button 
              onClick={() => onNavigate('documentation')}
              className="text-gray-700 hover:text-blue-600 transition-colors"
            >
              Documentation
            </button>
            
            {isLoggedIn ? (
              <Button onClick={onLogout} variant="outline">
                Logout
              </Button>
            ) : (
              <Button onClick={() => onNavigate('login')}>
                Login
              </Button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
