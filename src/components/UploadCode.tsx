import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Upload, File, X, Loader2, Download, Eye, ZoomIn, ZoomOut } from "lucide-react";
import { toast } from "sonner";
import { projectId } from "../utils/supabase/info";
import { createClient } from "../utils/supabase/client";
import { Badge } from "./ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { ScrollArea } from "./ui/scroll-area";

export function UploadCode() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<any>(null);
  const [zoom, setZoom] = useState(1);

  const getLanguageFromExtension = (filename: string): string => {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    const languageMap: Record<string, string> = {
      'js': 'javascript',
      'jsx': 'javascript',
      'ts': 'typescript',
      'tsx': 'typescript',
      'py': 'python',
      'java': 'java',
      'cs': 'csharp',
      'go': 'go',
      'cpp': 'cpp',
      'c': 'c',
      'h': 'c',
      'php': 'php',
      'rb': 'ruby'
    };
    return languageMap[ext] || 'javascript';
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Reset previous analysis
      setAnalysis(null);
      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        setFileContent(content);
      };
      reader.readAsText(file);
      
      toast.success(`File "${file.name}" loaded successfully`);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setFileContent("");
    setAnalysis(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || !fileContent) {
      toast.error('Please select a file first');
      return;
    }
    
    setIsAnalyzing(true);
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        toast.error('Please log in to analyze code');
        setIsAnalyzing(false);
        return;
      }

      const language = getLanguageFromExtension(selectedFile.name);

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-91e014f0/analyze-code`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            code: fileContent,
            language,
            fileName: selectedFile.name,
            projectId: null
          }),
        }
      );

      const data = await response.json();
      
      if (response.ok) {
        setAnalysis(data.analysis);
        toast.success('Code analyzed successfully!');
      } else {
        console.error('Code analysis error:', data.error);
        toast.error(data.error || 'Failed to analyze code');
      }
    } catch (error) {
      console.error('Failed to analyze code:', error);
      toast.error('Failed to analyze code. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExport = () => {
    if (!analysis) return;
    
    const exportData = {
      fileName: selectedFile?.name,
      language: analysis.language,
      analyzedAt: analysis.createdAt,
      metrics: {
        lines: analysis.metrics.totalLines,
        functions: analysis.metrics.functions,
        classes: analysis.metrics.classes,
        imports: analysis.dependencies.imports,
        complexity: analysis.dependencies.complexity
      },
      dependencies: analysis.dependencies,
      codeSmells: analysis.codeSmells
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', `code-analysis-${selectedFile?.name}-${Date.now()}.json`);
    linkElement.click();
    
    toast.success('Analysis exported successfully');
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Upload & Analyze Code</h1>
        <p className="text-gray-600">Upload code files for comprehensive analysis and dependency visualization.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle>File Upload</CardTitle>
            <CardDescription>Select a code file to analyze</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer">
              <input
                type="file"
                id="file-upload"
                className="hidden"
                accept=".js,.ts,.jsx,.tsx,.py,.java,.cs,.go,.cpp,.c,.h,.php,.rb"
                onChange={handleFileSelect}
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Click to upload or drag and drop</p>
                <p className="text-sm text-gray-500">
                  Supported: .js, .ts, .py, .java, .cs, .go, .cpp, .c, .h, .php, .rb
                </p>
              </label>
            </div>

            {selectedFile && (
              <div className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <File className="w-5 h-5 text-blue-600" />
                <div className="flex-1">
                  <p className="text-sm">{selectedFile.name}</p>
                  <p className="text-xs text-gray-500">
                    {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
                <Button size="sm" variant="ghost" onClick={handleRemoveFile}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
            )}

            <div className="space-y-2">
              <Label>File Type</Label>
              <Input 
                value={selectedFile ? selectedFile.name.split('.').pop() || '' : ''} 
                readOnly 
                placeholder="Auto-detected"
              />
            </div>

            <Button 
              onClick={handleAnalyze} 
              className="w-full" 
              disabled={!selectedFile || isAnalyzing}
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing File...
                </>
              ) : (
                <>
                  <Eye className="mr-2 h-4 w-4" />
                  Analyze File
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Preview/Results Section */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>Analysis Results</CardTitle>
                <CardDescription>Code insights and dependency visualization</CardDescription>
              </div>
              {analysis && (
                <Button size="sm" variant="outline" onClick={handleExport}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isAnalyzing ? (
              <div className="h-[500px] flex flex-col items-center justify-center text-center">
                <div className="relative mb-4">
                  <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
                  <div className="w-16 h-16 border-4 border-blue-600 rounded-full border-t-transparent animate-spin absolute top-0"></div>
                </div>
                <p className="text-gray-600">Analyzing code file...</p>
                <p className="text-sm text-gray-500 mt-2">Extracting dependencies and metrics</p>
              </div>
            ) : analysis ? (
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
                  <TabsTrigger value="preview">Code</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4 mt-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-2 text-green-700">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm">Analysis complete - {selectedFile?.name}</span>
                    </div>
                  </div>

                  {/* Metrics Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl text-blue-600">{analysis.metrics.totalLines}</div>
                      <div className="text-xs text-gray-600 mt-1">Total Lines</div>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="text-2xl text-purple-600">{analysis.metrics.functions}</div>
                      <div className="text-xs text-gray-600 mt-1">Functions</div>
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl text-green-600">{analysis.metrics.classes}</div>
                      <div className="text-xs text-gray-600 mt-1">Classes</div>
                    </div>
                    <div className="p-3 bg-orange-50 rounded-lg">
                      <div className="text-2xl text-orange-600">{analysis.dependencies.imports}</div>
                      <div className="text-xs text-gray-600 mt-1">Imports</div>
                    </div>
                  </div>

                  {/* Complexity Score */}
                  <div className="p-4 bg-white border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm">Complexity Score</span>
                      <span className="text-lg">{analysis.dependencies.complexity.toFixed(1)}/10</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          analysis.dependencies.complexity < 4 ? 'bg-green-500' :
                          analysis.dependencies.complexity < 7 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(analysis.dependencies.complexity * 10, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Code Smells */}
                  {analysis.codeSmells && analysis.codeSmells.length > 0 && (
                    <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <h4 className="text-sm mb-2">⚠️ Code Smells Detected</h4>
                      <ScrollArea className="h-32">
                        <ul className="space-y-1 text-sm text-gray-700">
                          {analysis.codeSmells.map((smell: string, i: number) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-yellow-600">•</span>
                              <span>{smell}</span>
                            </li>
                          ))}
                        </ul>
                      </ScrollArea>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="dependencies" className="space-y-4 mt-4">
                  {/* Dependency Graph */}
                  <div className="flex gap-2 mb-2">
                    <Button size="sm" variant="outline" onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}>
                      <ZoomOut className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setZoom(Math.min(2, zoom + 0.1))}>
                      <ZoomIn className="h-4 w-4" />
                    </Button>
                    <span className="text-sm text-gray-500 ml-auto my-auto">{Math.round(zoom * 100)}%</span>
                  </div>

                  <div 
                    className="border border-gray-200 rounded-lg p-6 bg-gray-50 overflow-auto"
                    style={{ 
                      height: '300px',
                      transform: `scale(${zoom})`,
                      transformOrigin: 'top left'
                    }}
                  >
                    <div className="flex flex-col items-center space-y-6">
                      {analysis.dependencies.graph?.nodes?.map((node: any) => (
                        <div key={node.id} className="relative">
                          <div className={`px-6 py-3 rounded-lg shadow-md min-w-[120px] ${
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
                              <div key={i} className="absolute left-1/2 top-full w-0.5 h-6 bg-gray-400"></div>
                            ))
                          }
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Import List */}
                  <div className="space-y-2">
                    <h4 className="text-sm">Detected Imports:</h4>
                    <ScrollArea className="h-40">
                      <div className="space-y-1">
                        {analysis.dependencies.importList?.map((imp: string, i: number) => (
                          <div key={i} className="flex items-center gap-2 text-sm p-2 bg-white rounded border">
                            <Badge variant="outline" className="text-xs">{imp}</Badge>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </TabsContent>

                <TabsContent value="preview" className="mt-4">
                  {fileContent && (
                    <ScrollArea className="h-[450px]">
                      <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                        <pre className="text-xs font-mono">
                          <code>{fileContent}</code>
                        </pre>
                      </div>
                    </ScrollArea>
                  )}
                </TabsContent>
              </Tabs>
            ) : fileContent && !isAnalyzing ? (
              <ScrollArea className="h-[500px]">
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg">
                  <pre className="text-xs font-mono">
                    <code>{fileContent}</code>
                  </pre>
                </div>
              </ScrollArea>
            ) : (
              <div className="h-[500px] flex flex-col items-center justify-center text-center text-gray-400">
                <File className="w-12 h-12 mb-4" />
                <p>No file selected</p>
                <p className="text-sm mt-2">Upload a file to see analysis</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}