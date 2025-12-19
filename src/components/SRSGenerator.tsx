import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Loader2, Download, Copy, FileText } from "lucide-react";
import { projectId } from "../utils/supabase/info";
import { createClient } from "../utils/supabase/client";
import { toast } from "sonner";

export function SRSGenerator() {
  const [inputText, setInputText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [document, setDocument] = useState<any>(null);

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      toast.error('Please enter a problem statement');
      return;
    }

    setIsGenerating(true);
    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        toast.error('Please log in to generate documents');
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-91e014f0/generate-srs`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            text: inputText,
            projectId: null
          }),
        }
      );

      const data = await response.json();
      
      if (response.ok) {
        setDocument(data.document);
        toast.success('SRS document generated successfully!');
      } else {
        toast.error(data.error || 'Failed to generate document');
      }
    } catch (error) {
      console.error('Failed to generate SRS:', error);
      toast.error('Failed to generate document');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    setInputText("");
    setDocument(null);
  };

  const handleDownload = () => {
    if (!document) return;
    
    let content = `${document.output.title}\n`;
    content += `Version: ${document.output.version}\n`;
    content += `Date: ${document.output.date}\n\n`;
    content += '='.repeat(50) + '\n\n';
    
    document.output.sections.forEach((section: any) => {
      content += `${section.title}\n${'-'.repeat(section.title.length)}\n\n`;
      content += `${section.content}\n\n`;
    });
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SRS-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    
    toast.success('Document downloaded successfully');
  };

  const handleCopy = () => {
    if (!document) return;
    
    let content = `${document.output.title}\n`;
    content += `Version: ${document.output.version}\n`;
    content += `Date: ${document.output.date}\n\n`;
    
    document.output.sections.forEach((section: any) => {
      content += `${section.title}\n${section.content}\n\n`;
    });
    
    navigator.clipboard.writeText(content);
    toast.success('Document copied to clipboard');
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl mb-2">SRS Generator</h1>
        <p className="text-gray-600">Generate comprehensive Software Requirements Specification documents with AI.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle>Input</CardTitle>
            <CardDescription>Enter your problem statement or project description</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="problem-statement">Problem Statement</Label>
              <Textarea
                id="problem-statement"
                placeholder="E.g., We need to develop a cloud-based project management system that allows teams to collaborate in real-time, track project progress, manage tasks, and generate reports. The system should support multiple user roles, file sharing, notifications, and integrate with popular third-party tools..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                rows={16}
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
                    <FileText className="mr-2 h-4 w-4" />
                    Generate SRS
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
                <CardTitle>SRS Document</CardTitle>
                <CardDescription>Generated specification document</CardDescription>
              </div>
              {document && (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={handleCopy}>
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleDownload}>
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isGenerating ? (
              <div className="h-[500px] flex flex-col items-center justify-center text-center">
                <div className="relative mb-4">
                  <div className="w-16 h-16 border-4 border-purple-200 rounded-full"></div>
                  <div className="w-16 h-16 border-4 border-purple-600 rounded-full border-t-transparent animate-spin absolute top-0"></div>
                </div>
                <p className="text-gray-600">Processing with AI...</p>
                <p className="text-sm text-gray-500 mt-2">Analyzing requirements and generating SRS document</p>
              </div>
            ) : document ? (
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2 text-green-700">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Success - Document generated</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="border-b pb-4">
                    <h2 className="text-2xl mb-2">{document.output.title}</h2>
                    <div className="flex gap-4 text-sm text-gray-600">
                      <span>Version: {document.output.version}</span>
                      <span>Date: {document.output.date}</span>
                    </div>
                  </div>
                  
                  {document.output.sections?.map((section: any, index: number) => (
                    <div key={index} className="space-y-2">
                      <h3 className="text-lg text-blue-600">{section.title}</h3>
                      <p className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                        {section.content}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-[500px] flex flex-col items-center justify-center text-center text-gray-400">
                <FileText className="w-12 h-12 mb-4" />
                <p>Your generated SRS document will appear here</p>
                <p className="text-sm mt-2">Enter a problem statement and click Generate to start</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
