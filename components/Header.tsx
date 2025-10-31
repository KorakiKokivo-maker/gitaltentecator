
import React from 'react';
import { GithubIcon } from './icons/GithubIcon';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 flex items-center justify-center sticky top-0 z-10">
      <div className="flex items-center gap-3">
        <GithubIcon className="h-8 w-8 text-blue-400" />
        <h1 className="text-2xl font-bold text-gray-100 tracking-tight">GitHub Code Auditor</h1>
      </div>
    </header>
  );
};
