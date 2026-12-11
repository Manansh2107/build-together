const GITHUB_API_BASE = 'https://api.github.com';

/**
 * Fetches public GitHub repositories matching a query with timeout and AbortSignal support.
 */
export const searchGithubRepositories = async (
  query,
  { page = 1, perPage = 6, sort = 'stars', signal } = {}
) => {
  const trimmed = (query || '').trim() || 'react student project';
  const url = `${GITHUB_API_BASE}/search/repositories?q=${encodeURIComponent(trimmed)}&sort=${encodeURIComponent(sort)}&order=desc&page=${page}&per_page=${perPage}`;

  const response = await fetch(url, {
    signal,
    headers: { Accept: 'application/vnd.github+json' },
  });

  if (response.status === 403 || response.status === 429) {
    throw new Error('GitHub API rate limit reached. Please wait a moment and retry.');
  }

  if (!response.ok) {
    throw new Error(`GitHub API request failed (status ${response.status}).`);
  }

  const data = await response.json();
  return {
    items: data.items || [],
    totalCount: Math.min(data.total_count || 0, 60),
  };
};

/**
 * Fetches a GitHub user's profile and latest public repositories.
 */
export const fetchGithubUserWithRepos = async (username, { signal } = {}) => {
  const cleanUsername = (username || '').trim().replace(/^@/, '');
  if (!cleanUsername) {
    throw new Error('Please enter a valid GitHub username.');
  }

  const [userRes, reposRes] = await Promise.all([
    fetch(`${GITHUB_API_BASE}/users/${encodeURIComponent(cleanUsername)}`, {
      signal,
      headers: { Accept: 'application/vnd.github+json' },
    }),
    fetch(
      `${GITHUB_API_BASE}/users/${encodeURIComponent(cleanUsername)}/repos?sort=updated&per_page=4`,
      {
        signal,
        headers: { Accept: 'application/vnd.github+json' },
      }
    ),
  ]);

  if (userRes.status === 404) {
    throw new Error(`GitHub user "@${cleanUsername}" was not found.`);
  }
  if (userRes.status === 403 || userRes.status === 429) {
    throw new Error('GitHub API rate limit reached. Please try again in a moment.');
  }
  if (!userRes.ok) {
    throw new Error(`Unable to fetch GitHub profile (${userRes.status}).`);
  }

  const user = await userRes.json();
  const repos = reposRes.ok ? await reposRes.json() : [];

  return { user, repos };
};
