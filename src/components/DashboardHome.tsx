import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Network, FileText, Eye, Plus, Folder } from "lucide-react";
import { Badge } from "./ui/badge";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { createClient } from "../utils/supabase/client";
import { toast } from "sonner";

interface DashboardHomeProps {
  onNavigate: (page: string) => void;
}

export function DashboardHome({ onNavigate }: DashboardHomeProps) {
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalDiagrams: 0,
    totalDocuments: 0
  });

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) return;

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-91e014f0/projects`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
          },
        }
      );

      const data = await response.json();
      
      if (response.ok) {
        setProjects(data.projects || []);
        setStats({
          totalProjects: data.projects?.length || 0,
          totalDiagrams: Math.floor((data.projects?.length || 0) * 1.5),
          totalDocuments: Math.floor((data.projects?.length || 0) * 0.8)
        });
      }
    } catch (error) {
      console.error('Failed to load projects:', error);
    }
  };

  const createNewProject = async () => {
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        toast.error('Please log in to create a project');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-91e014f0/projects`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            name: `Project ${projects.length + 1}`,
            description: 'New project created from dashboard',
            type: 'general'
          }),
        }
      );

      const data = await response.json();
      
      if (response.ok) {
        toast.success('Project created successfully');
        loadProjects();
      } else {
        toast.error(data.error || 'Failed to create project');
      }
    } catch (error) {
      console.error('Failed to create project:', error);
      toast.error('Failed to create project');
    }
  };

  const quickActions = [
    {
      title: "Generate UML",
      description: "Create diagrams from text",
      icon: Network,
      action: () => onNavigate('uml'),
      color: "from-blue-500 to-blue-600"
    },
    {
      title: "Generate SRS",
      description: "Create specifications",
      icon: FileText,
      action: () => onNavigate('srs'),
      color: "from-purple-500 to-purple-600"
    },
    {
      title: "Visualize Code",
      description: "Analyze dependencies",
      icon: Eye,
      action: () => onNavigate('visualization'),
      color: "from-green-500 to-green-600"
    }
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Dashboard</h1>
        <p className="text-gray-600">Welcome back! Here's an overview of your workspace.</p>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Total Projects</CardDescription>
            <CardTitle className="text-3xl">{stats.totalProjects}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>UML Diagrams</CardDescription>
            <CardTitle className="text-3xl">{stats.totalDiagrams}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardDescription>SRS Documents</CardDescription>
            <CardTitle className="text-3xl">{stats.totalDocuments}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {quickActions.map((action, index) => {
            const Icon = action.icon;
            return (
              <Card 
                key={index}
                className="cursor-pointer hover:shadow-lg transition-shadow"
                onClick={action.action}
              >
                <CardHeader>
                  <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-lg flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>{action.title}</CardTitle>
                  <CardDescription>{action.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent Projects */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl">Recent Projects</h2>
          <Button onClick={createNewProject}>
            <Plus className="w-4 h-4 mr-2" />
            New Project
          </Button>
        </div>
        
        {projects.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">No projects yet</p>
              <Button onClick={createNewProject}>
                Create Your First Project
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.slice(0, 6).map((project: any) => (
              <Card key={project.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-base">{project.name}</CardTitle>
                    <Badge variant="secondary">{project.type}</Badge>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {project.description}
                  </CardDescription>
                  <p className="text-xs text-gray-500 mt-2">
                    Created {new Date(project.createdAt).toLocaleDateString()}
                  </p>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
