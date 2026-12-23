/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Unit tests for the GitHub repository service (live mapping, caching and curated fallbacks).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchGitHubRepos } from './githubService';
import { CURATED_GITHUB_REPOS } from '../data/portfolioData';

/** Builds a minimal GitHub REST API repo payload. */
function apiRepo(id: number, overrides: Record<string, unknown> = {}) {
  return {
    id,
    name: `repo-${id}`,
    description: `Description ${id}`,
    language: 'TypeScript',
    stargazers_count: id,
    forks_count: 0,
    html_url: `https://github.com/mackdr91/repo-${id}`,
    homepage: null,
    topics: ['three', 'react'],
    updated_at: '2026-11-05T12:00:00Z',
    fork: false,
    ...overrides,
  };
}

/** Stubs global fetch to resolve with the given JSON body and status. */
function mockFetch(body: unknown, ok = true) {
  const fn = vi.fn().mockResolvedValue({ ok, json: () => Promise.resolve(body) });
  vi.stubGlobal('fetch', fn);
  return fn;
}

describe('fetchGitHubRepos', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('returns curated repos for a blank username without calling the API', async () => {
    const fetchSpy = mockFetch([]);
    const result = await fetchGitHubRepos('   ');
    expect(result).toEqual({ repos: CURATED_GITHUB_REPOS, source: 'curated' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('maps live repos, filters forks and caches the result', async () => {
    const live = Array.from({ length: 6 }, (_, i) => apiRepo(i + 1));
    mockFetch([...live, apiRepo(99, { fork: true })]);

    const result = await fetchGitHubRepos('mackdr91');

    expect(result.source).toBe('live');
    expect(result.repos).toHaveLength(6);
    expect(result.repos[0]).toMatchObject({
      id: 1,
      language: 'TypeScript',
      languageColor: '#3178c6',
      updatedAt: '2026-11',
    });
    expect(result.repos.some((r) => r.id === 99)).toBe(false);
    expect(sessionStorage.getItem('atelier_gh_repos_v2_mackdr91')).not.toBeNull();
  });

  it('pads sparse accounts with curated repos', async () => {
    mockFetch([apiRepo(1)]);
    const result = await fetchGitHubRepos('mackdr91');
    expect(result.repos).toHaveLength(Math.min(6, 1 + CURATED_GITHUB_REPOS.length));
  });

  it('serves from session cache on subsequent calls', async () => {
    mockFetch(Array.from({ length: 6 }, (_, i) => apiRepo(i + 1)));
    await fetchGitHubRepos('mackdr91');
    const secondFetch = mockFetch([]);
    const result = await fetchGitHubRepos('mackdr91');
    expect(secondFetch).not.toHaveBeenCalled();
    expect(result.source).toBe('live');
  });

  it('falls back to curated repos on HTTP errors and network failures', async () => {
    mockFetch({}, false);
    expect((await fetchGitHubRepos('mackdr91')).source).toBe('curated');

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect((await fetchGitHubRepos('mackdr91')).source).toBe('curated');
  });
});
