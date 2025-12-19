import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Network, FileText, Eye, Sparkles, Zap, Shield } from "lucide-react";

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const features = [
    {
      icon: Network,
      title: "Text to UML",
      description: "Transform natural language descriptions into professional UML diagrams instantly using AI."
    },
    {
      icon: FileText,
      title: "AI SRS Generator",
      description: "Generate comprehensive Software Requirement Specifications from project descriptions."
    },
    {
      icon: Eye,
      title: "Code Visualizer",
      description: "Visualize code dependencies and architecture with interactive diagrams and graphs."
    }
  ];

  const benefits = [
    {
      icon: Sparkles,
      title: "AI-Powered",
      description: "Leverage advanced AI to automate documentation and design tasks."
    },
    {
      icon: Zap,
      title: "Fast & Efficient",
      description: "Generate diagrams and documents in seconds, not hours."
    },
    {
      icon: Shield,
      title: "Professional Quality",
      description: "Production-ready outputs suitable for academic and enterprise use."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <h1 className="text-5xl mb-6 bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
            NDEX – Neural Design Explorer
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Visualize, Document, and Understand Code with AI.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" onClick={() => onNavigate('login')}>
              Get Started
            </Button>
            <Button size="lg" variant="outline" onClick={() => onNavigate('dashboard')}>
              Try Demo
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mt-24">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="border-gray-200 hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription className="text-base">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {/* Benefits Section */}
        <div className="mt-24">
          <h2 className="text-3xl text-center mb-12">Why Choose NDEX?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <div key={index} className="text-center">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Icon className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl mb-2">{benefit.title}</h3>
                  <p className="text-gray-600">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-24 bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl p-12 text-center text-white">
          <h2 className="text-3xl mb-4">Ready to Transform Your Workflow?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join researchers, developers, and teams using NDEX for smarter documentation.
          </p>
          <Button size="lg" variant="secondary" onClick={() => onNavigate('login')}>
            Start Free Trial
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 mt-24 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="mb-4">NDEX</h3>
              <p className="text-gray-600 text-sm">
                Neural Design Explorer for AI-powered software visualization and documentation.
              </p>
            </div>
            <div>
              <h4 className="text-sm mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><button onClick={() => onNavigate('features')}>Features</button></li>
                <li><button onClick={() => onNavigate('documentation')}>Documentation</button></li>
                <li><a href="#">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="#">About</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="#">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li><a href="mailto:contact@ndex.ai">contact@ndex.ai</a></li>
                <li><a href="#">Support</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-200 mt-8 pt-8 text-center text-sm text-gray-600">
            © 2025 NDEX. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
