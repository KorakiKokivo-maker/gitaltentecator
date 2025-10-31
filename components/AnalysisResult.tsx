
import React from 'react';
import type { AnalysisResponse } from '../types';
import { CodeViewer } from './CodeViewer';

interface AnalysisResultProps {
  result: AnalysisResponse;
}

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ result }) => {
  return (
    <div className="flex flex-col lg:flex-row gap-4 w-full h-full overflow-hidden">
        <div className="bg-gray-800/50 rounded-lg flex flex-col w-full lg:w-1/2 overflow-hidden">
            <div className="p-3 bg-gray-700/50 border-b border-gray-700">
                <h3 className="font-mono text-sm font-semibold text-green-300">Analysis & Explanation</h3>
            </div>
            <div className="p-4 overflow-y-auto prose prose-sm prose-invert max-w-none">
                <div dangerouslySetInnerHTML={{ __html: result.explanation.replace(/\n/g, '<br />') }} />
            </div>
        </div>
        <CodeViewer title="Suggested Fix" code={result.fixedCode} />
    </div>
  );
};
