import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Loader2, Download, Eye, ZoomIn, ZoomOut } from "lucide-react";
import { projectId } from "../utils/supabase/info";
import { createClient } from "../utils/supabase/client";
import { toast } from "sonner";
import { Badge } from "./ui/badge";

export function CodeVisualization() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [zoom, setZoom] = useState(1);

  const handleAnalyze = async () => {
    if (!code.trim()) {
      toast.error('Please enter some code');
      return;
    }

    setIsAnalyzing(true);
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        toast.error('Please log in to analyze code');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-91e014f0/analyze-code`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            code,
            language,
            projectId: null
          }),
        }
      );

      const data = await response.json();
      
      if (response.ok) {
        setAnalysis(data.analysis);
        toast.success('Code analyzed successfully!');
      } else {
        toast.error(data.error || 'Failed to analyze code');
      }
    } catch (error) {
      console.error('Failed to analyze code:', error);
      toast.error('Failed to analyze code');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClear = () => {
    setCode("");
    setAnalysis(null);
  };

  const handleExport = () => {
    if (!analysis) return;
    
    const dataStr = JSON.stringify(analysis, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', `code-analysis-${Date.now()}.json`);
    linkElement.click();
    
    toast.success('Analysis exported successfully');
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Code Visualization</h1>
        <p className="text-gray-600">Analyze code dependencies and visualize architecture with interactive diagrams.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle>Code Input</CardTitle>
            <CardDescription>Paste your code for analysis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="language">Programming Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger id="language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="javascript">JavaScript</SelectItem>
                  <SelectItem value="typescript">TypeScript</SelectItem>
                  <SelectItem value="python">Python</SelectItem>
                  <SelectItem value="java">Java</SelectItem>
                  <SelectItem value="csharp">C#</SelectItem>
                  <SelectItem value="go">Go</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="code-input">Source Code</Label>
              <Textarea
                id="code-input"
                placeholder="Paste your code here..."
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={16}
                className="resize-none font-mono text-sm"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleAnalyze} disabled={isAnalyzing} className="flex-1">
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Eye className="mr-2 h-4 w-4" />
                    Analyze Code
                  </>
                )}
              </Button>
              <Button onClick={handleClear} variant="outline">
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Visualization Section */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Dependency Graph</CardTitle>
                <CardDescription>Interactive visualization of code structure</CardDescription>
              </div>
              {analysis && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}>
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setZoom(Math.min(2, zoom + 0.1))}>
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleExport}>
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isAnalyzing ? (
              <div className="h-[500px] flex flex-col items-center justify-center text-center">
                <div className="relative mb-4">
                  <div className="w-16 h-16 border-4 border-green-200 rounded-full"></div>
                  <div className="w-16 h-16 border-4 border-green-600 rounded-full border-t-transparent animate-spin absolute top-0"></div>
                </div>
                <p className="text-gray-600">Processing with AI...</p>
                <p className="text-sm text-gray-500 mt-2">Analyzing code structure and dependencies</p>
              </div>
            ) : analysis ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Success - Analysis complete</span>
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-3 bg-blue-50 rounded-lg text-center">
                    <div className="text-2xl text-blue-600">{analysis.dependencies.imports}</div>
                    <div className="text-xs text-gray-600 mt-1">Imports</div>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg text-center">
                    <div className="text-2xl text-purple-600">{analysis.dependencies.modules}</div>
                    <div className="text-xs text-gray-600 mt-1">Modules</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg text-center">
                    <div className="text-2xl text-green-600">{analysis.dependencies.complexity.toFixed(1)}</div>
                    <div className="text-xs text-gray-600 mt-1">Complexity</div>
                  </div>
                </div>

                {/* Dependency Graph */}
                <div 
                  className="border border-gray-200 rounded-lg p-6 bg-gray-50 overflow-auto"
                  style={{ 
                    height: '350px',
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top left'
                  }}
                >
                  <div className="flex flex-col items-center space-y-8">
                    {analysis.dependencies.graph?.nodes?.map((node: any) => (
                      <div key={node.id} className="relative">
                        <div className={`px-6 py-3 rounded-lg shadow-md ${
                          node.type === 'entry' ? 'bg-blue-500 text-white' :
                          node.type === 'module' ? 'bg-white border-2 border-gray-300' :
                          'bg-gray-100'
                        }`}>
                          <div className="text-center">
                            <div className="text-sm">{node.label}</div>
                            <Badge variant="secondary" className="mt-1 text-xs">
                              {node.type}
                            </Badge>
                          </div>
                        </div>
                        
                        {/* Connection lines */}
                        {analysis.dependencies.graph.edges
                          .filter((edge: any) => edge.from === node.id)
                          .map((edge: any, i: number) => (
                            <div key={i} className="absolute left-1/2 top-full w-0.5 h-8 bg-gray-400"></div>
                          ))
                        }
                      </div>
                    ))}
                  </div>
                </div>

                {/* Module List */}
                <div className="space-y-2">
                  <h4 className="text-sm">Module Dependencies:</h4>
                  <div className="space-y-1">
                    {analysis.dependencies.graph?.edges?.map((edge: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 text-sm p-2 bg-white rounded border">
                        <Badge variant="outline">{edge.from}</Badge>
                        <span className="text-gray-400">→</span>
                        <Badge variant="outline">{edge.to}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-[500px] flex flex-col items-center justify-center text-center text-gray-400">
                <Eye className="w-12 h-12 mb-4" />
                <p>Your code visualization will appear here</p>
                <p className="text-sm mt-2">Paste your code and click Analyze to start</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
