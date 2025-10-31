import type { GithubFile } from '../types';

const GITHUB_API_BASE = 'https://api.github.com';

export function parseGitHubUrl(url: string): { owner: string; repo: string } | null {
  const match = url.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (match && match[1] && match[2]) {
    return { owner: match[1], repo: match[2].replace('.git', '') };
  }
  return null;
}

export async function fetchRepoContents(owner: string, repo: string, path: string = ''): Promise<GithubFile[]> {
  const url = `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/${path}`;
  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Repository not found. Please check the URL.');
    }
    const errorData = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
    throw new Error(`Failed to fetch repository contents: ${errorData.message}`);
  }

  const data: GithubFile[] = await response.json();
  // Sort with directories first, then by name
  return data.sort((a, b) => {
    if (a.type === 'dir' && b.type === 'file') return -1;
    if (a.type === 'file' && b.type === 'dir') return 1;
    return a.name.localeCompare(b.name);
  });
}

export async function fetchFileContent(downloadUrl: string): Promise<string> {
  // Use the download_url directly as it points to the raw content
  const response = await fetch(downloadUrl);

  if (!response.ok) {
    throw new Error('Failed to fetch file content.');
  }

  return response.text();
}