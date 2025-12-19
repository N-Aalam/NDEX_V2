import { useState, useEffect } from "react";
import { Navbar } from "./components/Navbar";
import { LandingPage } from "./components/LandingPage";
import { LoginPage } from "./components/LoginPage";
import { DashboardSidebar } from "./components/DashboardSidebar";
import { DashboardHome } from "./components/DashboardHome";
import { TextToUML } from "./components/TextToUML";
import { SRSGenerator } from "./components/SRSGenerator";
import { CodeVisualization } from "./components/CodeVisualization";
import { AdminPanel } from "./components/AdminPanel";
import { UploadCode } from "./components/UploadCode";
import { Settings } from "./components/Settings";
import { Toaster } from "./components/ui/sonner";
import { createClient } from "./utils/supabase/client";
import { toast } from "sonner";

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.access_token) {
        setIsLoggedIn(true);
        loadUserProfile(session.access_token);
      }
    } catch (error) {
      console.error('Session check failed:', error);
    }
  };

  const loadUserProfile = async (accessToken: string) => {
    try {
      const { projectId } = await import('./utils/supabase/info');
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-91e014f0/profile`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
      }
    } catch (error) {
      console.error('Failed to load user profile:', error);
    }
  };

  const handleLoginSuccess = async () => {
    setIsLoggedIn(true);
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      loadUserProfile(session.access_token);
    }
    setCurrentPage('dashboard');
  };

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      setIsLoggedIn(false);
      setUserProfile(null);
      setCurrentPage('home');
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error('Logout failed');
    }
  };

  const handleNavigate = (page: string) => {
    // If trying to access protected pages without login, redirect to login
    const protectedPages = ['dashboard', 'upload', 'uml', 'srs', 'visualization', 'settings', 'admin'];
    
    if (protectedPages.includes(page) && !isLoggedIn) {
      setCurrentPage('login');
      toast.error('Please log in to access this feature');
      return;
    }
    
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <LandingPage onNavigate={handleNavigate} />;
      
      case 'login':
        return <LoginPage onLoginSuccess={handleLoginSuccess} />;
      
      case 'features':
      case 'documentation':
        return (
          <div className="min-h-screen bg-gray-50 py-16">
            <div className="max-w-4xl mx-auto px-4">
              <h1 className="text-4xl mb-8">
                {currentPage === 'features' ? 'Features' : 'Documentation'}
              </h1>
              <p className="text-gray-600">Content coming soon...</p>
            </div>
          </div>
        );
      
      case 'dashboard':
        return <DashboardHome onNavigate={handleNavigate} />;
      
      case 'upload':
        return <UploadCode />;
      
      case 'uml':
        return <TextToUML />;
      
      case 'srs':
        return <SRSGenerator />;
      
      case 'visualization':
        return <CodeVisualization />;
      
      case 'settings':
        return <Settings />;
      
      case 'admin':
        if (userProfile?.role !== 'Admin') {
          return (
            <div className="p-8">
              <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <h2 className="text-xl text-red-600 mb-2">Access Denied</h2>
                <p className="text-gray-600">You don't have permission to access the admin panel.</p>
              </div>
            </div>
          );
        }
        return <AdminPanel />;
      
      default:
        return <LandingPage onNavigate={handleNavigate} />;
    }
  };

  const isDashboardPage = [
    'dashboard', 'upload', 'uml', 'srs', 'visualization', 'settings', 'admin'
  ].includes(currentPage);

  return (
    <div className="min-h-screen bg-gray-50">
      {currentPage !== 'login' && (
        <Navbar 
          isLoggedIn={isLoggedIn} 
          onNavigate={handleNavigate}
          onLogout={handleLogout}
        />
      )}
      
      {isDashboardPage && isLoggedIn ? (
        <div className="flex">
          <DashboardSidebar 
            currentPage={currentPage}
            onNavigate={handleNavigate}
            userRole={userProfile?.role || 'Developer'}
          />
          <div className="flex-1 bg-gray-50">
            {renderPage()}
          </div>
        </div>
      ) : (
        renderPage()
      )}
      
      <Toaster />
    </div>
  );
}
