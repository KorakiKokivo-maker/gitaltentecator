
import React from 'react';
import type { GithubFile } from '../types';
import { FolderIcon } from './icons/FolderIcon';
import { FileIcon } from './icons/FileIcon';

interface FileTreeProps {
  files: GithubFile[];
  onFileSelect: (file: GithubFile) => void;
  selectedFilePath: string | null;
}

export const FileTree: React.FC<FileTreeProps> = ({ files, onFileSelect, selectedFilePath }) => {
  return (
    <div className="bg-gray-800/50 rounded-lg p-3 flex-grow overflow-y-auto">
      <h2 className="text-md font-semibold mb-2 text-gray-300 px-2">Repository Files</h2>
      <ul>
        {files.map((file) => (
          <li key={file.sha}>
            <button
              onClick={() => onFileSelect(file)}
              disabled={file.type === 'dir'}
              className={`w-full text-left flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors duration-150 ${
                file.type === 'dir'
                  ? 'text-gray-400 cursor-not-allowed'
                  : selectedFilePath === file.path 
                  ? 'bg-blue-600/50 text-white font-medium'
                  : 'text-gray-300 hover:bg-gray-700/50'
              }`}
            >
              {file.type === 'dir' ? <FolderIcon className="h-4 w-4 text-yellow-400" /> : <FileIcon className="h-4 w-4 text-blue-300" />}
              <span className="truncate">{file.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
