import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Loader2, Download, Copy, Sparkles } from "lucide-react";
import { projectId } from "../utils/supabase/info";
import { createClient } from "../utils/supabase/client";
import { toast } from "sonner";

export function TextToUML() {
  const [inputText, setInputText] = useState("");
  const [diagramType, setDiagramType] = useState("class");
  const [isGenerating, setIsGenerating] = useState(false);
  const [diagram, setDiagram] = useState<any>(null);

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      toast.error('Please enter a description');
      return;
    }

    setIsGenerating(true);
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        toast.error('Please log in to generate diagrams');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-91e014f0/generate-uml`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            text: inputText,
            diagramType: diagramType,
            projectId: null
          }),
        }
      );

      const data = await response.json();
      
      if (response.ok) {
        setDiagram(data.diagram);
        toast.success('UML diagram generated successfully!');
      } else {
        toast.error(data.error || 'Failed to generate diagram');
      }
    } catch (error) {
      console.error('Failed to generate UML:', error);
      toast.error('Failed to generate diagram');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    setInputText("");
    setDiagram(null);
  };

  const handleExport = () => {
    if (!diagram) return;
    
    const dataStr = JSON.stringify(diagram.output, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `uml-diagram-${Date.now()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    toast.success('Diagram exported successfully');
  };

  const handleCopy = () => {
    if (!diagram) return;
    
    navigator.clipboard.writeText(JSON.stringify(diagram.output, null, 2));
    toast.success('Diagram copied to clipboard');
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">Text-to-UML Generator</h1>
        <p className="text-gray-600">Transform natural language into professional UML diagrams using AI.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle>Input</CardTitle>
            <CardDescription>Describe your system or use case</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="diagram-type">Diagram Type</Label>
              <Select value={diagramType} onValueChange={setDiagramType}>
                <SelectTrigger id="diagram-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="class">Class Diagram</SelectItem>
                  <SelectItem value="sequence">Sequence Diagram</SelectItem>
                  <SelectItem value="usecase">Use Case Diagram</SelectItem>
                  <SelectItem value="activity">Activity Diagram</SelectItem>
                  <SelectItem value="state">State Diagram</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="input-text">Description</Label>
              <Textarea
                id="input-text"
                placeholder="E.g., Create a user management system with authentication, authorization, and user profile management. Users can register, login, update their profile, and reset passwords..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                rows={12}
                className="resize-none"
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleGenerate} disabled={isGenerating} className="flex-1">
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate
                  </>
                )}
              </Button>
              <Button onClick={handleClear} variant="outline">
                Clear
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Output Section */}
        <Card>
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle>UML Diagram</CardTitle>
                <CardDescription>AI-generated diagram output</CardDescription>
              </div>
              {diagram && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={handleCopy}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleExport}>
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isGenerating ? (
              <div className="h-96 flex flex-col items-center justify-center text-center">
                <div className="relative mb-4">
                  <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
                  <div className="w-16 h-16 border-4 border-blue-600 rounded-full border-t-transparent animate-spin absolute top-0"></div>
                </div>
                <p className="text-gray-600">Processing with AI...</p>
                <p className="text-sm text-gray-500 mt-2">Analyzing your description and generating UML diagram</p>
              </div>
            ) : diagram ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Success - Diagram generated</span>
                  </div>
                </div>
                
                {diagram.output.type === 'class' ? (
                  <div className="space-y-4">
                    {diagram.output.classes?.map((cls: any, index: number) => (
                      <div key={index} className="border border-gray-300 rounded-lg overflow-hidden">
                        <div className="bg-blue-50 px-4 py-2 border-b border-gray-300">
                          <p className="text-center">{cls.name}</p>
                        </div>
                        <div className="px-4 py-2 border-b border-gray-300 bg-white">
                          {cls.attributes?.map((attr: string, i: number) => (
                            <p key={i} className="text-sm">- {attr}</p>
                          ))}
                        </div>
                        <div className="px-4 py-2 bg-white">
                          {cls.methods?.map((method: string, i: number) => (
                            <p key={i} className="text-sm">+ {method}</p>
                          ))}
                        </div>
                      </div>
                    ))}
                    
                    {diagram.output.relationships && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <h4 className="text-sm mb-2">Relationships:</h4>
                        {diagram.output.relationships.map((rel: any, i: number) => (
                          <p key={i} className="text-sm text-gray-700">
                            {rel.from} → {rel.to} ({rel.type})
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                ) : diagram.output.type === 'sequence' ? (
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h4 className="text-sm mb-3">Participants:</h4>
                      <div className="flex gap-4 justify-around mb-6">
                        {diagram.output.participants?.map((p: string, i: number) => (
                          <div key={i} className="text-center">
                            <div className="w-16 h-16 bg-blue-500 text-white rounded-lg flex items-center justify-center mx-auto mb-2">
                              {p.substring(0, 2).toUpperCase()}
                            </div>
                            <p className="text-sm">{p}</p>
                          </div>
                        ))}
                      </div>
                      
                      <h4 className="text-sm mb-3">Interactions:</h4>
                      {diagram.output.interactions?.map((interaction: any, i: number) => (
                        <div key={i} className="flex items-center gap-2 mb-2">
                          <span className="text-sm">{interaction.from}</span>
                          <div className="flex-1 border-t-2 border-blue-500 border-dashed"></div>
                          <span className="text-xs text-gray-600">{interaction.message}</span>
                          <div className="flex-1 border-t-2 border-blue-500"></div>
                          <span className="text-sm">{interaction.to}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <pre className="bg-gray-50 p-4 rounded-lg text-sm overflow-auto max-h-96">
                    {JSON.stringify(diagram.output, null, 2)}
                  </pre>
                )}
              </div>
            ) : (
              <div className="h-96 flex flex-col items-center justify-center text-center text-gray-400">
                <Sparkles className="w-12 h-12 mb-4" />
                <p>Your generated diagram will appear here</p>
                <p className="text-sm mt-2">Enter a description and click Generate to start</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
