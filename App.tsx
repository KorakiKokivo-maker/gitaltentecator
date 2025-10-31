
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { RepoInput } from './components/RepoInput';
import { FileTree } from './components/FileTree';
import { CodeViewer } from './components/CodeViewer';
import { AnalysisResult } from './components/AnalysisResult';
import { Loader } from './components/Loader';
import { fetchRepoContents, fetchFileContent, parseGitHubUrl } from './services/githubService';
import { analyzeCodeForErrors } from './services/geminiService';
import type { GithubFile, AnalysisResponse } from './types';

const App: React.FC = () => {
  const [files, setFiles] = useState<GithubFile[]>([]);
  const [selectedFileContent, setSelectedFileContent] = useState<string | null>(null);
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [isLoadingRepo, setIsLoadingRepo] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchRepo = useCallback(async (url: string) => {
    setIsLoadingRepo(true);
    setError(null);
    setFiles([]);
    setSelectedFileContent(null);
    setAnalysisResult(null);

    try {
      const parts = parseGitHubUrl(url);
      if (!parts) {
        throw new Error("Invalid GitHub repository URL. Please use the format: https://github.com/owner/repo");
      }
      const { owner, repo } = parts;
      const repoFiles = await fetchRepoContents(owner, repo);
      setFiles(repoFiles);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch repository.');
    } finally {
      setIsLoadingRepo(false);
    }
  }, []);

  const handleFileSelect = useCallback(async (file: GithubFile) => {
    if (file.type !== 'file') return;

    setIsAnalyzing(true);
    setError(null);
    setSelectedFileContent(null);
    setAnalysisResult(null);
    setSelectedFilePath(file.path);

    try {
      const content = await fetchFileContent(file.download_url);
      setSelectedFileContent(content);

      const fileExtension = file.name.split('.').pop() || '';
      const result = await analyzeCodeForErrors(content, fileExtension);
      setAnalysisResult(result);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze file.');
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <Header />
      <main className="flex-grow flex flex-col md:flex-row p-4 gap-4">
        <aside className="w-full md:w-1/4 lg:w-1/5 flex flex-col gap-4">
          <RepoInput onFetch={handleFetchRepo} isLoading={isLoadingRepo} />
          {error && !isLoadingRepo && <div className="text-red-400 bg-red-900/50 p-3 rounded-lg text-sm">{error}</div>}
          {isLoadingRepo && <div className="flex justify-center items-center h-48"><Loader /></div>}
          {!isLoadingRepo && files.length > 0 && <FileTree files={files} onFileSelect={handleFileSelect} selectedFilePath={selectedFilePath} />}
        </aside>
        
        <div className="w-full md:w-3/4 lg:w-4/5 flex flex-col gap-4 overflow-hidden">
          {isAnalyzing ? (
              <div className="flex-grow flex flex-col justify-center items-center bg-gray-800/50 rounded-lg p-6">
                <Loader />
                <p className="mt-4 text-lg text-gray-400">Gemini is analyzing {selectedFilePath}...</p>
                <p className="text-sm text-gray-500">This may take a moment.</p>
              </div>
          ) : selectedFileContent && analysisResult ? (
            <div className="flex flex-col lg:flex-row gap-4 h-full overflow-y-auto">
              <CodeViewer title={`Original: ${selectedFilePath}`} code={selectedFileContent} />
              <AnalysisResult result={analysisResult} />
            </div>
          ) : (
            <div className="flex-grow flex justify-center items-center bg-gray-800/50 rounded-lg">
              <div className="text-center text-gray-500">
                <p className="text-xl">Welcome to the GitHub Code Auditor</p>
                <p>Enter a public repository URL, then select a file to begin analysis.</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
