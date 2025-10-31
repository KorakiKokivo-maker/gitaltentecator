
import React, { useState } from 'react';

interface CodeViewerProps {
  title: string;
  code: string;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({ title, code }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

  return (
    <div className="bg-gray-800/50 rounded-lg flex flex-col w-full lg:w-1/2 overflow-hidden">
      <div className="flex justify-between items-center p-3 bg-gray-700/50 border-b border-gray-700">
        <h3 className="font-mono text-sm font-semibold text-gray-300 truncate">{title}</h3>
        <button 
            onClick={handleCopy}
            className="text-xs bg-gray-600 hover:bg-gray-500 text-gray-200 px-2 py-1 rounded-md transition-colors"
        >
            {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 text-sm overflow-auto flex-grow text-gray-200">
        <code className="language-js">{code}</code>
      </pre>
    </div>
  );
};
