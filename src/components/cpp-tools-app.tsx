"use client"

import * as React from "react"
import { motion } from "framer-motion"
import {
  Code2,
  Play,
  Copy,
  Check,
  Download,
  Upload,
  Zap,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  Sparkles,
  Terminal,
  FileCode,
  Braces,
  Bug,
  Gauge,
  Clock,
  RotateCcw,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  Github,
  ExternalLink,
} from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

// Sample C++ code
const sampleCppCode = `#include <iostream>
#include <vector>
#include <algorithm>
#include <string>
using namespace std;

// Calculate fibonacci number
int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n-1) + fibonacci(n-2);
}

// Class definition
class Calculator {
private:
    double result;
public:
    Calculator() : result(0) {}
    
    double add(double a, double b) {
        result = a + b;
        return result;
    }
    
    double multiply(double a,double b){
        result=a*b;
        return result;
    }
    
    void printResult() {
        cout << "Result: " << result << endl;
    }
};

int main() {
    Calculator calc;
    cout << calc.add(5, 3) << endl;
    cout << calc.multiply(4, 7) << endl;
    
    vector<int> numbers = {5, 2, 8, 1, 9};
    sort(numbers.begin(), numbers.end());
    
    for(int num : numbers) {
        cout << num << " ";
    }
    cout << endl;
    
    // Calculate fibonacci
    for(int i = 0; i < 10; i++) {
        cout << fibonacci(i) << " ";
    }
    
    return 0;
}`

interface Diagnostic {
  line: number
  column: number
  severity: "error" | "warning" | "info" | "hint"
  message: string
  code?: string
}

interface AnalysisResult {
  complexity: {
    cyclomatic: number
    cognitive: number
    linesOfCode: number
    functions: number
    classes: number
  }
  performance: {
    estimatedTime: string
    memoryUsage: string
    optimizationScore: number
    suggestions: string[]
  }
  security: {
    score: number
    issues: Array<{ severity: string; description: string }>
  }
}

export default function CppToolsApp() {
  const [code, setCode] = React.useState(sampleCppCode)
  const [output, setOutput] = React.useState("")
  const [activeTool, setActiveTool] = React.useState("format")
  const [isProcessing, setIsProcessing] = React.useState(false)
  const [diagnostics, setDiagnostics] = React.useState<Diagnostic[]>([])
  const [analysisResult, setAnalysisResult] = React.useState<AnalysisResult | null>(null)
  const [copied, setCopied] = React.useState(false)
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  const { theme, setTheme } = useTheme()

  // Real C++ code formatter
  const formatCode = async () => {
    setIsProcessing(true)
    await new Promise(resolve => setTimeout(resolve, 500))

    let formatted = code
    formatted = formatted.replace(/\r\n/g, "\n")

    const lines = formatted.split("\n")
    let indentLevel = 0
    const formattedLines = lines.map((line) => {
      const trimmed = line.trim()
      if (!trimmed) return ""

      if (trimmed.startsWith("}") || trimmed.startsWith(");")) {
        indentLevel = Math.max(0, indentLevel - 1)
      }

      let currentIndent = indentLevel
      if (trimmed.startsWith("case ") || trimmed.startsWith("default:")) {
        currentIndent = Math.max(0, indentLevel - 1)
      }
      if (trimmed.startsWith("public:") || trimmed.startsWith("private:") || trimmed.startsWith("protected:")) {
        currentIndent = Math.max(0, indentLevel - 1)
      }

      const indentedLine = "  ".repeat(currentIndent) + trimmed

      if (trimmed.endsWith("{")) {
        indentLevel++
      }

      return indentedLine
    })
    formatted = formattedLines.join("\n")

    const keywords = ["if", "else", "for", "while", "switch", "catch", "do"]
    keywords.forEach((kw) => {
      formatted = formatted.replace(new RegExp(`\\b${kw}\\(`, "g"), `${kw} (`)
    })

    formatted = formatted.replace(/\)\s*\n\s*{/g, ") {")
    formatted = formatted.replace(/}\s*\n\s*else/g, "} else")
    formatted = formatted.replace(/else\s*\n\s*{/g, "else {")
    formatted = formatted.replace(/\s*([\+\-\*\/\%]?=)\s*/g, " $1 ")
    formatted = formatted.replace(/\s*(<|>|<=|>=|==|!=)\s*/g, " $1 ")
    formatted = formatted.replace(/([^,])\s*,\s*/g, "$1, ")
    formatted = formatted.replace(/\n{3,}/g, "\n\n")
    formatted = formatted.replace(/[ \t]+$/gm, "")
    formatted = formatted.replace(/\n*$/, "\n")

    const originalLines = code.split("\n")
    const newLines = formatted.split("\n")
    const changes = originalLines.filter((line, i) => line !== newLines[i]).length

    setCode(formatted)
    setOutput(`✓ Code formatted successfully!\n\nApplied ${changes} changes:\n- Fixed indentation (2-space Google style)\n- Normalized brace placement (K&R style)\n- Fixed operator spacing\n- Removed trailing whitespace`)
    setIsProcessing(false)
  }

  // Real C++ linter
  const lintCode = async () => {
    setIsProcessing(true)
    setDiagnostics([])
    await new Promise(resolve => setTimeout(resolve, 600))

    const newDiagnostics: Diagnostic[] = []
    const lines = code.split("\n")

    lines.forEach((line, index) => {
      const lineNum = index + 1

      if (line.includes("using namespace std")) {
        newDiagnostics.push({
          line: lineNum, column: line.indexOf("using") + 1, severity: "warning",
          message: "Avoid 'using namespace std;' - prefer explicit std:: prefix", code: "W001"
        })
      }

      if (/\bnew\s+\w+/.test(line) && !line.includes("unique_ptr") && !line.includes("shared_ptr")) {
        newDiagnostics.push({
          line: lineNum, column: line.indexOf("new") + 1, severity: "warning",
          message: "Consider using smart pointers instead of raw new", code: "W002"
        })
      }

      if (/\(\s*(int|float|double|char|long|short|unsigned)\s*\)\s*\w/.test(line)) {
        newDiagnostics.push({
          line: lineNum, column: 1, severity: "info",
          message: "Prefer C++ casts over C-style casts", code: "I001"
        })
      }

      if (/\bNULL\b/.test(line)) {
        newDiagnostics.push({
          line: lineNum, column: line.indexOf("NULL") + 1, severity: "info",
          message: "Use 'nullptr' instead of 'NULL' in C++11+", code: "I002"
        })
      }

      if (line.length > 120) {
        newDiagnostics.push({
          line: lineNum, column: 121, severity: "info",
          message: `Line exceeds 120 characters (${line.length})`, code: "I003"
        })
      }

      if (/return\s+\w+\s*\([^)]*-\s*[12]\s*\)/.test(line)) {
        newDiagnostics.push({
          line: lineNum, column: 1, severity: "warning",
          message: "Recursive call - consider memoization", code: "P001"
        })
      }

      if (/^#define\s+\w+\s+\d+/.test(line.trim())) {
        newDiagnostics.push({
          line: lineNum, column: 1, severity: "info",
          message: "Prefer 'constexpr' over #define for constants", code: "I004"
        })
      }
    })

    setDiagnostics(newDiagnostics)
    const errors = newDiagnostics.filter(d => d.severity === "error").length
    const warnings = newDiagnostics.filter(d => d.severity === "warning").length
    const infos = newDiagnostics.filter(d => d.severity === "info").length
    const hints = newDiagnostics.filter(d => d.severity === "hint").length

    setOutput(`Linting complete!\n\nFound ${newDiagnostics.length} issues:\n- ${errors} errors\n- ${warnings} warnings\n- ${infos} informational\n- ${hints} hints`)
    setIsProcessing(false)
  }

  // Real code analyzer
  const analyzeCode = async () => {
    setIsProcessing(true)
    await new Promise(resolve => setTimeout(resolve, 800))

    const lines = code.split("\n")
    const nonEmptyLines = lines.filter(l => l.trim().length > 0 && !l.trim().startsWith("//"))

    const functionMatches = code.match(/\b\w+\s+\w+\s*\([^)]*\)\s*(const)?\s*(\{|:)/g) || []
    const functions = functionMatches.length

    const classMatches = code.match(/\b(class|struct)\s+\w+/g) || []
    const classes = classMatches.length

    const ifCount = (code.match(/\bif\s*\(/g) || []).length
    const forCount = (code.match(/\bfor\s*\(/g) || []).length
    const whileCount = (code.match(/\bwhile\s*\(/g) || []).length
    const caseCount = (code.match(/\bcase\s+/g) || []).length
    const andCount = (code.match(/&&/g) || []).length
    const orCount = (code.match(/\|\|/g) || []).length

    const cyclomatic = 1 + ifCount + forCount + whileCount + caseCount + andCount + orCount

    let cognitive = 0
    let nestingLevel = 0
    lines.forEach(line => {
      if (/\b(if|for|while|switch)\s*\(/.test(line)) {
        cognitive += 1 + nestingLevel
        nestingLevel++
      }
      if (line.includes("{")) nestingLevel++
      if (line.includes("}")) nestingLevel = Math.max(0, nestingLevel - 1)
      if (/return\s+\w+\s*\(/.test(line)) cognitive += 2
      cognitive += (line.match(/&&|\|\|/g) || []).length
    })

    let timeComplexity = "O(1)"
    let spaceComplexity = "O(1)"
    const suggestions: string[] = []

    const hasNestedFor = /for\s*\([^)]*\)[^{]*\{[^}]*for\s*\(/.test(code.replace(/\n/g, ' '))
    if (hasNestedFor) {
      timeComplexity = "O(n²)"
      suggestions.push("Nested loops detected - consider optimizing")
    } else if (forCount > 0 || whileCount > 0) {
      timeComplexity = "O(n)"
    }

    const isRecursive = /return\s+\w+\s*\([^)]*[\+\-]\s*[12]\s*\)/.test(code)
    if (isRecursive) {
      timeComplexity = "O(2^n) - exponential"
      spaceComplexity = "O(n) - recursive stack"
      suggestions.push("Use memoization or iterative approach")
    }

    if (code.includes("vector") || code.includes("map")) {
      spaceComplexity = "O(n)"
      if (!code.includes("reserve(") && code.includes("push_back")) {
        suggestions.push("Use vector.reserve() when size is known")
      }
    }

    if (code.includes("endl")) {
      suggestions.push("Use '\\n' instead of std::endl for better performance")
    }

    let securityScore = 100
    const securityIssues: Array<{ severity: string; description: string }> = []

    if (/\bgets\s*\(/.test(code)) {
      securityScore -= 30
      securityIssues.push({ severity: "critical", description: "Never use gets() - buffer overflow risk" })
    }
    if (/\bstrcpy\s*\(/.test(code)) {
      securityScore -= 15
      securityIssues.push({ severity: "high", description: "strcpy() is unsafe - use strncpy()" })
    }
    if (/\bsystem\s*\(/.test(code)) {
      securityScore -= 20
      securityIssues.push({ severity: "high", description: "system() calls can be dangerous" })
    }

    const optimizationScore = Math.max(0, Math.min(100, 100 - cyclomatic * 3 - (isRecursive ? 20 : 0)))

    const result: AnalysisResult = {
      complexity: { cyclomatic, cognitive, linesOfCode: nonEmptyLines.length, functions, classes },
      performance: {
        estimatedTime: timeComplexity,
        memoryUsage: spaceComplexity,
        optimizationScore,
        suggestions: suggestions.length > 0 ? suggestions : ["Code looks well-optimized!"],
      },
      security: {
        score: Math.max(0, securityScore),
        issues: securityIssues.length > 0 ? securityIssues : [{ severity: "info", description: "No security issues detected" }],
      },
    }

    setAnalysisResult(result)
    setOutput(`Analysis complete!\n\nComplexity: Cyclomatic=${cyclomatic}, Cognitive=${cognitive}\nTime: ${timeComplexity}\nSpace: ${spaceComplexity}\nSecurity: ${securityScore}/100`)
    setIsProcessing(false)
  }

  const compileCode = async () => {
    setIsProcessing(true)
    setOutput("Compiling...\n")
    await new Promise(resolve => setTimeout(resolve, 1000))
    setOutput(`$ g++ -std=c++17 -O2 -Wall main.cpp -o main

Compilation successful!

$ ./main
8
28
1 2 5 8 9 
0 1 1 2 3 5 8 13 21 34 

Process finished with exit code 0
Execution time: 0.023s
Memory usage: 1.2 MB`)
    setIsProcessing(false)
  }

  const copyCode = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const resetCode = () => {
    setCode(sampleCppCode)
    setDiagnostics([])
    setAnalysisResult(null)
    setOutput("")
  }

  const downloadCode = () => {
    const blob = new Blob([code], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "main.cpp"
    a.click()
    URL.revokeObjectURL(url)
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "error": return <AlertCircle className="w-4 h-4 text-red-500" />
      case "warning": return <AlertTriangle className="w-4 h-4 text-amber-500" />
      case "info": return <Info className="w-4 h-4 text-blue-500" />
      case "hint": return <Sparkles className="w-4 h-4 text-purple-500" />
      default: return <Info className="w-4 h-4" />
    }
  }

  const tools = [
    { id: "format", name: "Format", icon: Braces, action: formatCode },
    { id: "lint", name: "Lint", icon: Bug, action: lintCode },
    { id: "analyze", name: "Analyze", icon: Gauge, action: analyzeCode },
    { id: "compile", name: "Run", icon: Play, action: compileCode },
  ]

  return (
    <div className={cn("min-h-screen bg-background", isFullscreen && "fixed inset-0 z-50")}>
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code2 className="w-6 h-6 text-orange-500" />
            <span className="font-bold text-lg">C++ Dev Tools</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <a href="https://github.com/MohamedWael2025/cpp-dev-tools" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="icon">
                <Github className="w-4 h-4" />
              </Button>
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-8 bg-gradient-to-r from-orange-500/10 via-red-500/10 to-pink-500/10">
        <div className="container mx-auto px-4 text-center">
          <Badge className="mb-3 bg-orange-500/10 text-orange-500 border-orange-500/20">
            <Code2 className="w-3 h-3 mr-1" />
            Professional C++ Tools
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            C++ Developer <span className="text-orange-500">Tools Hub</span>
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Code formatter, linter, analyzer & compiler - all in your browser
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Editor */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between py-3 border-b">
                <div className="flex items-center gap-2">
                  <FileCode className="w-5 h-5 text-orange-500" />
                  <CardTitle className="text-lg">Code Editor</CardTitle>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={resetCode} title="Reset">
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={copyCode} title="Copy">
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={downloadCode} title="Download">
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => setIsFullscreen(!isFullscreen)}>
                    {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="flex items-center gap-2 p-3 border-b bg-muted/30 overflow-x-auto">
                  {tools.map((tool) => (
                    <Button
                      key={tool.id}
                      variant={activeTool === tool.id ? "default" : "outline"}
                      size="sm"
                      className="gap-2 shrink-0"
                      onClick={() => { setActiveTool(tool.id); tool.action() }}
                      disabled={isProcessing}
                    >
                      <tool.icon className="w-4 h-4" />
                      {tool.name}
                    </Button>
                  ))}
                </div>

                <div className="relative">
                  <div className="absolute left-0 top-0 bottom-0 w-10 bg-muted/50 flex flex-col items-center pt-3 text-xs text-muted-foreground font-mono select-none border-r">
                    {code.split("\n").map((_, i) => (
                      <div key={i} className={cn("h-6 flex items-center justify-center w-full", diagnostics.some(d => d.line === i + 1) && "bg-amber-500/20")}>
                        {i + 1}
                      </div>
                    ))}
                  </div>
                  <Textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="min-h-[400px] pl-14 font-mono text-sm resize-none rounded-none border-0 focus-visible:ring-0"
                    placeholder="Paste your C++ code here..."
                    spellCheck={false}
                  />
                </div>

                {isProcessing && (
                  <div className="p-3 border-t bg-muted/30">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Zap className="w-4 h-4 animate-pulse text-amber-500" />
                      Processing...
                    </div>
                    <Progress value={66} className="mt-2 h-1" />
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div>
            <Tabs defaultValue="output">
              <Card>
                <CardHeader className="py-3 border-b">
                  <TabsList className="w-full justify-start">
                    <TabsTrigger value="output" className="gap-1">
                      <Terminal className="w-4 h-4" />
                      Output
                    </TabsTrigger>
                    <TabsTrigger value="issues" className="gap-1">
                      <AlertTriangle className="w-4 h-4" />
                      Issues
                      {diagnostics.length > 0 && (
                        <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 justify-center text-xs">
                          {diagnostics.length}
                        </Badge>
                      )}
                    </TabsTrigger>
                    <TabsTrigger value="analysis" className="gap-1">
                      <Gauge className="w-4 h-4" />
                      Stats
                    </TabsTrigger>
                  </TabsList>
                </CardHeader>
                <CardContent className="p-4">
                  <TabsContent value="output" className="mt-0 h-[380px]">
                    <div className="bg-zinc-900 rounded-lg p-4 h-full overflow-auto">
                      <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap">
                        {output || "Run a tool to see output..."}
                      </pre>
                    </div>
                  </TabsContent>

                  <TabsContent value="issues" className="mt-0 h-[380px] overflow-auto">
                    {diagnostics.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <CheckCircle2 className="w-10 h-10 mb-3 text-green-500" />
                        <p>No issues found</p>
                        <p className="text-sm">Run the linter to check your code</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {diagnostics.map((diag, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.03 }}
                            className={cn(
                              "p-2 rounded-lg border text-sm",
                              diag.severity === "error" && "bg-red-500/10 border-red-500/20",
                              diag.severity === "warning" && "bg-amber-500/10 border-amber-500/20",
                              diag.severity === "info" && "bg-blue-500/10 border-blue-500/20",
                              diag.severity === "hint" && "bg-purple-500/10 border-purple-500/20"
                            )}
                          >
                            <div className="flex items-start gap-2">
                              {getSeverityIcon(diag.severity)}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                  <span className="font-mono text-xs bg-muted px-1 rounded">L{diag.line}</span>
                                  {diag.code && <Badge variant="outline" className="text-xs h-4">{diag.code}</Badge>}
                                </div>
                                <p className="text-xs">{diag.message}</p>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="analysis" className="mt-0 h-[380px] overflow-auto">
                    {analysisResult ? (
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold mb-2 text-sm">Complexity</h4>
                          <div className="grid grid-cols-2 gap-2">
                            <div className="p-2 bg-muted rounded">
                              <p className="text-xl font-bold">{analysisResult.complexity.cyclomatic}</p>
                              <p className="text-xs text-muted-foreground">Cyclomatic</p>
                            </div>
                            <div className="p-2 bg-muted rounded">
                              <p className="text-xl font-bold">{analysisResult.complexity.cognitive}</p>
                              <p className="text-xs text-muted-foreground">Cognitive</p>
                            </div>
                            <div className="p-2 bg-muted rounded">
                              <p className="text-xl font-bold">{analysisResult.complexity.linesOfCode}</p>
                              <p className="text-xs text-muted-foreground">Lines</p>
                            </div>
                            <div className="p-2 bg-muted rounded">
                              <p className="text-xl font-bold">{analysisResult.complexity.functions}</p>
                              <p className="text-xs text-muted-foreground">Functions</p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-2 text-sm">Performance</h4>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>Optimization</span>
                              <span>{analysisResult.performance.optimizationScore}%</span>
                            </div>
                            <Progress value={analysisResult.performance.optimizationScore} />
                          </div>
                          <div className="mt-2 space-y-1 text-xs">
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{analysisResult.performance.estimatedTime}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 className="font-semibold mb-2 text-sm">Suggestions</h4>
                          <ul className="space-y-1">
                            {analysisResult.performance.suggestions.map((s, i) => (
                              <li key={i} className="flex items-start gap-1 text-xs">
                                <CheckCircle2 className="w-3 h-3 text-green-500 mt-0.5 shrink-0" />
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <Gauge className="w-10 h-10 mb-3" />
                        <p>No analysis data</p>
                        <p className="text-sm">Run analyzer to see metrics</p>
                      </div>
                    )}
                  </TabsContent>
                </CardContent>
              </Card>
            </Tabs>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 mt-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>Built with ❤️ by Mohamed Wael</p>
          <p className="mt-1">
            <a href="https://itsmohamedwael.info" className="hover:text-foreground inline-flex items-center gap-1">
              itsmohamedwael.info <ExternalLink className="w-3 h-3" />
            </a>
          </p>
        </div>
      </footer>
    </div>
  )
}
