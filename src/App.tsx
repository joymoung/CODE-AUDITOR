/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { UploadCloud, Code2, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

export default function App() {
  const [code, setCode] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState<{ status: 'clean' | 'issues'; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setCode(content);
    };
    reader.readAsText(file);
  };

  const handleAnalyze = () => {
    if (!code.trim()) return;
    setIsAnalyzing(true);
    setResults(null);
    
    // Simulate static analysis delay
    setTimeout(() => {
      setIsAnalyzing(false);
      // Provide mock analysis based on basic text matching for demonstration
      if (code.includes('eval(') || code.includes('dangerouslySetInnerHTML')) {
        setResults({ 
          status: 'issues', 
          message: 'Potential security vulnerabilities detected: usage of eval() or dangerouslySetInnerHTML.' 
        });
      } else {
        setResults({ 
          status: 'clean', 
          message: 'No obvious security issues found in this snippet.' 
        });
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-zinc-200 p-6 md:p-12">
      <div className="max-w-5xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-medium tracking-tight text-zinc-900">Code Auditor</h1>
          <p className="text-zinc-500 mt-2 text-lg">Upload files or paste code snippets for static analysis.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <section className="space-y-6">
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors duration-200 flex flex-col items-center justify-center space-y-4 ${
                isDragging ? 'border-zinc-900 bg-zinc-100' : 'border-zinc-300 hover:border-zinc-400 bg-white'
              }`}
            >
              <UploadCloud className="w-8 h-8 text-zinc-400" />
              <div className="space-y-1">
                <p className="font-medium text-zinc-900">Click to upload or drag and drop</p>
                <p className="text-sm text-zinc-500">Supported formats: .js, .ts, .tsx, .py, .java, .txt</p>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".js,.ts,.tsx,.py,.java,.txt"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-zinc-700 font-medium">
                <Code2 className="w-5 h-5" />
                <span>Or paste code directly</span>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste your code snippet here..."
                className="w-full h-64 p-4 rounded-xl border border-zinc-200 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent font-mono text-sm resize-none"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!code.trim() || isAnalyzing}
              className="w-full py-3 px-4 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors flex items-center justify-center space-x-2"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Run Audit</span>
                </>
              )}
            </button>
          </section>

          {/* Results Section */}
          <section className="bg-white border border-zinc-200 rounded-xl p-6 md:p-8 flex flex-col min-h-[400px]">
            <h2 className="text-xl font-medium text-zinc-900 mb-6 border-b border-zinc-100 pb-4">Audit Results</h2>
            
            {!results && !isAnalyzing && (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 space-y-4">
                <ShieldCheck className="w-12 h-12 opacity-20" />
                <p>Submit code to see analysis results.</p>
              </div>
            )}

            {isAnalyzing && (
              <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 space-y-4">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
                <p>Running static analysis checks...</p>
              </div>
            )}

            {results && !isAnalyzing && (
              <div className={`flex-1 rounded-xl p-6 border ${results.status === 'clean' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
                <div className="flex items-start space-x-3">
                  {results.status === 'clean' ? (
                    <ShieldCheck className="w-6 h-6 flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h3 className="font-medium text-lg mb-2">
                      {results.status === 'clean' ? 'No Critical Issues' : 'Issues Detected'}
                    </h3>
                    <p className="opacity-90">{results.message}</p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
