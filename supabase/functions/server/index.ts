import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.ts';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Helper function to verify user
async function verifyUser(request: Request) {
  const accessToken = request.headers.get('Authorization')?.split(' ')[1];
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (!user?.id || error) {
    return null;
  }
  return user;
}

// Sign up route
app.post('/make-server-91e014f0/signup', async (c) => {
  try {
    const { email, password, name, role } = await c.req.json();
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role: role || 'Developer' },
      email_confirm: true // Automatically confirm email since email server hasn't been configured
    });

    if (error) {
      console.log('Sign up error:', error);
      return c.json({ error: `Error creating user: ${error.message}` }, 400);
    }

    return c.json({ user: data.user });
  } catch (error) {
    console.log('Sign up exception:', error);
    return c.json({ error: `Sign up failed: ${error.message}` }, 500);
  }
});

// Get user profile
app.get('/make-server-91e014f0/profile', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    return c.json({ 
      id: user.id,
      email: user.email,
      name: user.user_metadata?.name,
      role: user.user_metadata?.role || 'Developer'
    });
  } catch (error) {
    console.log('Profile fetch error:', error);
    return c.json({ error: `Failed to fetch profile: ${error.message}` }, 500);
  }
});

// Get all projects for a user
app.get('/make-server-91e014f0/projects', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const projects = await kv.getByPrefix(`project:${user.id}:`);
    return c.json({ projects });
  } catch (error) {
    console.log('Fetch projects error:', error);
    return c.json({ error: `Failed to fetch projects: ${error.message}` }, 500);
  }
});

// Create a new project
app.post('/make-server-91e014f0/projects', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { name, description, type } = await c.req.json();
    const projectId = crypto.randomUUID();
    const project = {
      id: projectId,
      userId: user.id,
      name,
      description,
      type,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await kv.set(`project:${user.id}:${projectId}`, project);
    return c.json({ project });
  } catch (error) {
    console.log('Create project error:', error);
    return c.json({ error: `Failed to create project: ${error.message}` }, 500);
  }
});

// Generate UML diagram (mock AI)
app.post('/make-server-91e014f0/generate-uml', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { text, projectId, diagramType } = await c.req.json();
    
    // Mock AI processing - in production, this would call an AI service
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing
    
    const umlId = crypto.randomUUID();
    const umlDiagram = {
      id: umlId,
      projectId,
      userId: user.id,
      type: diagramType || 'class',
      input: text,
      output: generateMockUML(text, diagramType),
      createdAt: new Date().toISOString()
    };

    await kv.set(`uml:${user.id}:${umlId}`, umlDiagram);
    return c.json({ diagram: umlDiagram });
  } catch (error) {
    console.log('Generate UML error:', error);
    return c.json({ error: `Failed to generate UML: ${error.message}` }, 500);
  }
});

// Generate SRS document (mock AI)
app.post('/make-server-91e014f0/generate-srs', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { text, projectId } = await c.req.json();
    
    // Mock AI processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const srsId = crypto.randomUUID();
    const srsDocument = {
      id: srsId,
      projectId,
      userId: user.id,
      input: text,
      output: generateMockSRS(text),
      createdAt: new Date().toISOString()
    };

    await kv.set(`srs:${user.id}:${srsId}`, srsDocument);
    return c.json({ document: srsDocument });
  } catch (error) {
    console.log('Generate SRS error:', error);
    return c.json({ error: `Failed to generate SRS: ${error.message}` }, 500);
  }
});

// Analyze code dependencies (mock)
app.post('/make-server-91e014f0/analyze-code', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { code, language, projectId, fileName } = await c.req.json();
    
    if (!code || code.trim().length === 0) {
      return c.json({ error: 'Code is required for analysis' }, 400);
    }
    
    // Perform comprehensive analysis
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const analysisId = crypto.randomUUID();
    const analysis = {
      id: analysisId,
      projectId,
      userId: user.id,
      language,
      fileName: fileName || 'untitled',
      code,
      metrics: analyzeCodeMetrics(code, language),
      dependencies: analyzeCodeDependencies(code, language),
      codeSmells: detectCodeSmells(code, language),
      createdAt: new Date().toISOString()
    };

    await kv.set(`analysis:${user.id}:${analysisId}`, analysis);
    return c.json({ analysis });
  } catch (error) {
    console.log('Analyze code error:', error);
    return c.json({ error: `Failed to analyze code: ${error.message}` }, 500);
  }
});

// Admin: Get all users
app.get('/make-server-91e014f0/admin/users', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user || user.user_metadata?.role !== 'Admin') {
      return c.json({ error: 'Unauthorized - Admin access required' }, 403);
    }

    const { data: { users }, error } = await supabase.auth.admin.listUsers();
    
    if (error) {
      return c.json({ error: `Failed to fetch users: ${error.message}` }, 500);
    }

    const userList = users.map(u => ({
      id: u.id,
      email: u.email,
      name: u.user_metadata?.name,
      role: u.user_metadata?.role,
      createdAt: u.created_at
    }));

    return c.json({ users: userList });
  } catch (error) {
    console.log('Admin fetch users error:', error);
    return c.json({ error: `Failed to fetch users: ${error.message}` }, 500);
  }
});

// Admin: Get analytics
app.get('/make-server-91e014f0/admin/analytics', async (c) => {
  try {
    const user = await verifyUser(c.req.raw);
    if (!user || user.user_metadata?.role !== 'Admin') {
      return c.json({ error: 'Unauthorized - Admin access required' }, 403);
    }

    const allProjects = await kv.getByPrefix('project:');
    const allUML = await kv.getByPrefix('uml:');
    const allSRS = await kv.getByPrefix('srs:');
    const allAnalysis = await kv.getByPrefix('analysis:');

    return c.json({
      analytics: {
        totalProjects: allProjects.length,
        totalUMLDiagrams: allUML.length,
        totalSRSDocuments: allSRS.length,
        totalCodeAnalyses: allAnalysis.length
      }
    });
  } catch (error) {
    console.log('Admin analytics error:', error);
    return c.json({ error: `Failed to fetch analytics: ${error.message}` }, 500);
  }
});

// Mock UML generator
function generateMockUML(text: string, type: string = 'class') {
  const keywords = text.toLowerCase().match(/\b\w+\b/g) || [];
  const classes = keywords.filter(w => w.length > 4).slice(0, 5);
  
  if (type === 'sequence') {
    return {
      type: 'sequence',
      participants: classes.slice(0, 3),
      interactions: classes.slice(0, 3).map((c, i) => ({
        from: classes[i % 3],
        to: classes[(i + 1) % 3],
        message: `process${i + 1}`
      }))
    };
  }
  
  return {
    type: 'class',
    classes: classes.map(name => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      attributes: ['id: string', 'name: string'],
      methods: ['create()', 'update()', 'delete()']
    })),
    relationships: classes.slice(0, -1).map((c, i) => ({
      from: c,
      to: classes[i + 1],
      type: 'association'
    }))
  };
}

// Mock SRS generator
function generateMockSRS(text: string) {
  return {
    title: 'Software Requirements Specification',
    version: '1.0',
    date: new Date().toLocaleDateString(),
    sections: [
      {
        title: '1. Introduction',
        content: `This document specifies the requirements for the system described as: "${text.substring(0, 100)}..."`
      },
      {
        title: '1.1 Purpose',
        content: 'The purpose of this SRS document is to provide a detailed description of the software system requirements.'
      },
      {
        title: '1.2 Scope',
        content: 'This system will address the requirements outlined in the project description, providing comprehensive functionality for the stated use cases.'
      },
      {
        title: '2. Functional Requirements',
        content: 'FR1: The system shall provide user authentication\nFR2: The system shall support data persistence\nFR3: The system shall provide real-time updates\nFR4: The system shall generate reports'
      },
      {
        title: '3. Non-Functional Requirements',
        content: 'NFR1: Performance - Response time < 2s\nNFR2: Security - Data encryption at rest and in transit\nNFR3: Scalability - Support 10,000+ concurrent users\nNFR4: Availability - 99.9% uptime'
      },
      {
        title: '4. System Architecture',
        content: 'The system will follow a three-tier architecture with presentation layer, business logic layer, and data access layer.'
      }
    ]
  };
}

// Mock dependency analyzer
function generateMockDependencies(code: string) {
  const lines = code.split('\\n');
  const imports = lines.filter(l => l.includes('import') || l.includes('require'));
  
  return {
    graph: {
      nodes: [
        { id: 'main', label: 'Main Module', type: 'entry' },
        { id: 'auth', label: 'Authentication', type: 'module' },
        { id: 'api', label: 'API Layer', type: 'module' },
        { id: 'db', label: 'Database', type: 'module' },
        { id: 'utils', label: 'Utilities', type: 'module' }
      ],
      edges: [
        { from: 'main', to: 'auth' },
        { from: 'main', to: 'api' },
        { from: 'api', to: 'db' },
        { from: 'auth', to: 'db' },
        { from: 'api', to: 'utils' }
      ]
    },
    imports: imports.length,
    modules: 5,
    complexity: Math.min(lines.length / 10, 10)
  };
}

// Mock code metrics analyzer
function analyzeCodeMetrics(code: string, language: string) {
  const lines = code.split('\n');
  const totalLines = lines.length;
  
  // Count comments based on language
  let commentLines = 0;
  let blankLines = 0;
  let functionCount = 0;
  let classCount = 0;
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Count blank lines
    if (trimmed.length === 0) {
      blankLines++;
      continue;
    }
    
    // Count comments
    if (language === 'python' && trimmed.startsWith('#')) {
      commentLines++;
    } else if (['javascript', 'typescript', 'java', 'csharp', 'go', 'cpp', 'c', 'php'].includes(language)) {
      if (trimmed.startsWith('//') || trimmed.startsWith('/*') || trimmed.startsWith('*')) {
        commentLines++;
      }
    }
    
    // Count functions
    if (language === 'python') {
      if (trimmed.startsWith('def ')) functionCount++;
      if (trimmed.startsWith('class ')) classCount++;
    } else if (['javascript', 'typescript'].includes(language)) {
      if (trimmed.includes('function ') || /const\s+\w+\s*=\s*\(/.test(trimmed) || /\w+\s*\(.*\)\s*{/.test(trimmed)) {
        functionCount++;
      }
      if (trimmed.startsWith('class ') || trimmed.includes('export class ')) {
        classCount++;
      }
    } else if (language === 'java' || language === 'csharp') {
      if (/\w+\s+\w+\s*\(.*\)\s*{/.test(trimmed)) functionCount++;
      if (trimmed.includes('class ')) classCount++;
    }
  }
  
  const codeLines = totalLines - commentLines - blankLines;
  
  return {
    totalLines,
    codeLines,
    commentLines,
    blankLines,
    functions: functionCount,
    classes: classCount
  };
}

// Comprehensive code dependency analyzer
function analyzeCodeDependencies(code: string, language: string) {
  const lines = code.split('\n');
  const importList: string[] = [];
  const nodes: any[] = [];
  const edges: any[] = [];
  
  // Extract imports based on language
  for (const line of lines) {
    const trimmed = line.trim();
    
    if (language === 'python') {
      // Python imports: import x, from x import y
      const importMatch = trimmed.match(/^import\s+([\w.,\s]+)/);
      const fromMatch = trimmed.match(/^from\s+([\w.]+)\s+import/);
      
      if (importMatch) {
        const modules = importMatch[1].split(',').map(m => m.trim());
        importList.push(...modules);
      } else if (fromMatch) {
        importList.push(fromMatch[1]);
      }
    } else if (['javascript', 'typescript'].includes(language)) {
      // JS/TS imports: import x from 'y', require('y')
      const importMatch = trimmed.match(/import\s+.*\s+from\s+['"]([^'"]+)['"]/);
      const requireMatch = trimmed.match(/require\s*\(\s*['"]([^'"]+)['"]\s*\)/);
      
      if (importMatch) {
        importList.push(importMatch[1]);
      } else if (requireMatch) {
        importList.push(requireMatch[1]);
      }
    } else if (language === 'java') {
      // Java imports
      const importMatch = trimmed.match(/^import\s+([\w.]+)/);
      if (importMatch) {
        importList.push(importMatch[1]);
      }
    } else if (language === 'csharp') {
      // C# using statements
      const usingMatch = trimmed.match(/^using\s+([\w.]+)/);
      if (usingMatch) {
        importList.push(usingMatch[1]);
      }
    } else if (language === 'go') {
      // Go imports
      const importMatch = trimmed.match(/^\s*"([^"]+)"/);
      if (importMatch && code.includes('import (')) {
        importList.push(importMatch[1]);
      }
    }
  }
  
  // Build dependency graph
  nodes.push({ id: 'main', label: 'Main File', type: 'entry' });
  
  const uniqueImports = [...new Set(importList)];
  const moduleNames = ['utils', 'api', 'database', 'auth', 'config', 'services', 'models'];
  
  uniqueImports.slice(0, 6).forEach((imp, i) => {
    const moduleName = moduleNames[i % moduleNames.length];
    const nodeId = `mod_${i}`;
    nodes.push({ 
      id: nodeId, 
      label: imp.split('/').pop() || imp.split('.').pop() || moduleName, 
      type: 'module' 
    });
    edges.push({ from: 'main', to: nodeId });
  });
  
  // Add some inter-module dependencies
  if (nodes.length > 3) {
    edges.push({ from: nodes[1].id, to: nodes[2].id });
  }
  if (nodes.length > 4) {
    edges.push({ from: nodes[2].id, to: nodes[3].id });
  }
  
  // Calculate complexity score
  const linesCount = lines.length;
  const importsCount = importList.length;
  const complexity = Math.min(
    (linesCount / 50) + (importsCount / 3) + (nodes.length / 2), 
    10
  );
  
  return {
    graph: {
      nodes,
      edges
    },
    imports: importList.length,
    importList: uniqueImports.slice(0, 20),
    modules: nodes.length - 1,
    complexity: Number(complexity.toFixed(2))
  };
}

// Code smell and issue detector
function detectCodeSmells(code: string, language: string) {
  const lines = code.split('\n');
  const smells: string[] = [];
  
  // Check for TODOs and FIXMEs
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.includes('TODO') || trimmed.includes('FIXME') || trimmed.includes('HACK')) {
      smells.push(`Line ${index + 1}: Found ${trimmed.includes('TODO') ? 'TODO' : trimmed.includes('FIXME') ? 'FIXME' : 'HACK'} comment`);
    }
  });
  
  // Check for long lines
  lines.forEach((line, index) => {
    if (line.length > 120) {
      smells.push(`Line ${index + 1}: Line exceeds 120 characters (${line.length} chars)`);
    }
  });
  
  // Check for console.log or print statements (potential debugging code left in)
  lines.forEach((line, index) => {
    if (language === 'python' && line.includes('print(')) {
      smells.push(`Line ${index + 1}: Debug print statement detected`);
    } else if (['javascript', 'typescript'].includes(language) && line.includes('console.log')) {
      smells.push(`Line ${index + 1}: Console.log statement detected`);
    }
  });
  
  // Check for deeply nested code
  lines.forEach((line, index) => {
    const indentLevel = line.search(/\S/);
    if (indentLevel > 20) {
      smells.push(`Line ${index + 1}: Deeply nested code detected (indentation level: ${indentLevel})`);
    }
  });
  
  // Check for very long functions (simple heuristic)
  let functionStartLine = -1;
  let braceCount = 0;
  
  lines.forEach((line, index) => {
    const trimmed = line.trim();
    
    // Detect function start
    if (language === 'python') {
      if (trimmed.startsWith('def ')) {
        functionStartLine = index;
      }
    } else if (['javascript', 'typescript', 'java', 'csharp'].includes(language)) {
      if (trimmed.includes('function ') || /\w+\s*\(.*\)\s*{/.test(trimmed)) {
        functionStartLine = index;
        braceCount = 0;
      }
      
      // Track braces
      braceCount += (line.match(/{/g) || []).length;
      braceCount -= (line.match(/}/g) || []).length;
      
      // Function ended
      if (functionStartLine >= 0 && braceCount === 0 && line.includes('}')) {
        const functionLength = index - functionStartLine;
        if (functionLength > 50) {
          smells.push(`Line ${functionStartLine + 1}: Long function detected (${functionLength} lines)`);
        }
        functionStartLine = -1;
      }
    }
  });
  
  // Check for missing error handling
  if (!code.includes('try') && !code.includes('catch') && !code.includes('except')) {
    if (code.length > 500) {
      smells.push('No error handling detected in file');
    }
  }
  
  // Limit to top 10 smells
  return smells.slice(0, 10);
}

Deno.serve(app.fetch);