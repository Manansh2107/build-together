import React, { useState, useContext, useMemo, useCallback, useEffect } from 'react';
import { SearchBar } from '../../components/SearchBar/SearchBar';
import { FilterBar } from '../../components/FilterBar/FilterBar';
import { ProjectCard } from '../../components/ProjectCard/ProjectCard';
import { Pagination } from '../../components/Pagination/Pagination';
import { Button } from '../../components/Button/Button';
import { AppContext } from '../../context/AppContext';
import { useDebounce } from '../../hooks/useDebounce';
import { searchGithubRepositories } from '../../services/githubApi';
import { FolderKanban, FolderSearch, Github, Star, GitFork, ExternalLink, RefreshCw, AlertCircle, Loader2 } from 'lucide-react';
import './ExploreProjects.css';

const PAGE_SIZE = 6;

export const ExploreProjects = () => {
  const { projects } = useContext(AppContext);

  const [activeMode, setActiveMode] = useState('student'); // 'student' | 'github'
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Student projects filters & pagination
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  // GitHub REST API state
  const [githubQuery, setGithubQuery] = useState('react student project');
  const debouncedGithubQuery = useDebounce(githubQuery, 400);
  const [githubSort, setGithubSort] = useState('stars');
  const [githubPage, setGithubPage] = useState(1);
  const [githubRepos, setGithubRepos] = useState([]);
  const [githubTotal, setGithubTotal] = useState(0);
  const [githubLoading, setGithubLoading] = useState(false);
  const [githubError, setGithubError] = useState('');
  const [retryTick, setRetryTick] = useState(0);

  const availableCategories = useMemo(
    () => Array.from(new Set(projects.map((p) => p.category).filter(Boolean))),
    [projects]
  );

  const filteredAndSortedProjects = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    const filtered = projects.filter((proj) => {
      const matchesSearch =
        query === '' ||
        proj.title.toLowerCase().includes(query) ||
        proj.description.toLowerCase().includes(query) ||
        proj.category.toLowerCase().includes(query) ||
        (proj.technologies || []).some((tech) => tech.toLowerCase().includes(query));

      const matchesCategory = categoryFilter === 'All' || proj.category === categoryFilter;
      const matchesDifficulty = difficultyFilter === 'All' || proj.difficulty === difficultyFilter;
      const matchesStatus = statusFilter === 'All' || proj.status === statusFilter;

      return matchesSearch && matchesCategory && matchesDifficulty && matchesStatus;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'progress-desc':
        sorted.sort((a, b) => (b.progress || 0) - (a.progress || 0));
        break;
      case 'slots-desc':
        sorted.sort(
          (a, b) =>
            (Number(b.teamSize || 4) - (b.members?.length || 0)) -
            (Number(a.teamSize || 4) - (a.members?.length || 0))
        );
        break;
      case 'title-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }
    return sorted;
  }, [projects, debouncedSearch, categoryFilter, difficultyFilter, statusFilter, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, categoryFilter, difficultyFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedProjects.length / PAGE_SIZE));
  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredAndSortedProjects.slice(start, start + PAGE_SIZE);
  }, [filteredAndSortedProjects, currentPage]);

  const handleResetFilters = useCallback(() => {
    setSearchTerm('');
    setCategoryFilter('All');
    setDifficultyFilter('All');
    setStatusFilter('All');
    setSortBy('newest');
    setCurrentPage(1);
  }, []);

  // Fetch GitHub repositories when the Open-Source tab is active
  useEffect(() => {
    if (activeMode !== 'github') return;
    const controller = new AbortController();
    setGithubLoading(true);
    setGithubError('');

    searchGithubRepositories(debouncedGithubQuery, {
      page: githubPage,
      perPage: PAGE_SIZE,
      sort: githubSort,
      signal: controller.signal,
    })
      .then(({ items, totalCount }) => {
        setGithubRepos(items);
        setGithubTotal(totalCount);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setGithubError(err?.message || 'Could not load GitHub repositories.');
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setGithubLoading(false);
        }
      });

    return () => controller.abort();
  }, [activeMode, debouncedGithubQuery, githubPage, githubSort, retryTick]);

  const handleGithubSearchChange = useCallback((val) => {
    setGithubQuery(val);
    setGithubPage(1);
  }, []);

  const githubTotalPages = Math.max(1, Math.ceil(githubTotal / PAGE_SIZE));

  return (
    <div className="container explore-page">
      <div className="page-header">
        <span className="section-subtitle">DISCOVER STUDENT IDEAS</span>
        <h1 className="page-title">Explore Projects</h1>
        <p className="page-subtitle">
          Find student projects looking for teammates or browse live open-source repositories for inspiration.
        </p>
      </div>

      {/* Mode Switch Buttons */}
      <div className="mode-btn-group explore-mode-tabs" role="tablist" aria-label="Explore source">
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'student'}
          className={`mode-btn ${activeMode === 'student' ? 'active' : ''}`}
          onClick={() => setActiveMode('student')}
        >
          <FolderKanban size={16} aria-hidden="true" />
          <span>Student Projects</span>
          <span className="mode-btn-count">{projects.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeMode === 'github'}
          className={`mode-btn ${activeMode === 'github' ? 'active' : ''}`}
          onClick={() => setActiveMode('github')}
        >
          <Github size={16} aria-hidden="true" />
          <span>Open-Source GitHub Inspiration</span>
        </button>
      </div>

      {activeMode === 'student' ? (
        <>
          <div className="explore-search-wrap">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search by project name, tech stack (e.g. React, Python), or keywords..."
            />
          </div>

          <FilterBar
            category={categoryFilter}
            onCategoryChange={setCategoryFilter}
            difficulty={difficultyFilter}
            onDifficultyChange={setDifficultyFilter}
            status={statusFilter}
            onStatusChange={setStatusFilter}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onReset={handleResetFilters}
            availableCategories={availableCategories}
          />

          <div className="results-count-bar">
            <span>
              Showing <strong>{filteredAndSortedProjects.length}</strong> of <strong>{projects.length}</strong> student projects
            </span>
          </div>

          {paginatedProjects.length > 0 ? (
            <>
              <div className="grid-3">
                {paginatedProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                totalItems={filteredAndSortedProjects.length}
                pageSize={PAGE_SIZE}
              />
            </>
          ) : (
            <div className="empty-state card">
              <FolderSearch size={48} className="empty-state-icon" />
              <h3 className="empty-state-title">No matching projects found</h3>
              <p className="empty-state-desc">
                We couldn't find any student projects matching your current search criteria. Try adjusting your filters.
              </p>
              <button type="button" onClick={handleResetFilters} className="btn btn-copper btn-md">
                Reset Filters
              </button>
            </div>
          )}
        </>
      ) : (
        <section className="github-explore-section" aria-label="Live GitHub Repositories">
          <div className="github-controls-row">
            <div className="github-search-flex">
              <SearchBar
                value={githubQuery}
                onChange={handleGithubSearchChange}
                placeholder="Search GitHub repositories (e.g. react dashboard, campus app, ai tutor)..."
              />
            </div>

            <div className="filter-item github-sort-box">
              <label htmlFor="github-sort" className="filter-label">Sort:</label>
              <select
                id="github-sort"
                value={githubSort}
                onChange={(e) => {
                  setGithubSort(e.target.value);
                  setGithubPage(1);
                }}
                className="filter-select"
              >
                <option value="stars">Most Stars</option>
                <option value="forks">Most Forks</option>
                <option value="updated">Recently Updated</option>
              </select>
            </div>
          </div>

          {githubLoading ? (
            <div className="card api-loading-box" role="status" aria-live="polite">
              <Loader2 size={28} className="api-spinner" />
              <p>Fetching live repositories from GitHub REST API...</p>
            </div>
          ) : githubError ? (
            <div className="empty-state card" role="alert">
              <AlertCircle size={44} className="api-error-icon" />
              <h3 className="empty-state-title">Unable to Fetch Repositories</h3>
              <p className="empty-state-desc">{githubError}</p>
              <Button
                variant="copper"
                icon={RefreshCw}
                onClick={() => setRetryTick((t) => t + 1)}
              >
                Retry Request
              </Button>
            </div>
          ) : githubRepos.length > 0 ? (
            <>
              <div className="grid-3">
                {githubRepos.map((repo) => (
                  <article key={repo.id} className="card github-repo-card">
                    <div className="github-repo-header">
                      <span className="badge badge-evergreen">{repo.language || 'Open Source'}</span>
                      <span className="github-repo-stats">
                        <Star size={14} /> {repo.stargazers_count.toLocaleString()}
                      </span>
                    </div>
                    <h3 className="github-repo-title">{repo.full_name}</h3>
                    <p className="github-repo-desc">
                      {repo.description || 'No repository description provided.'}
                    </p>
                    <div className="github-repo-footer">
                      <span className="github-repo-forks">
                        <GitFork size={14} /> {repo.forks_count.toLocaleString()} forks
                      </span>
                      <a
                        href={repo.html_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline btn-sm"
                      >
                        View Repo <ExternalLink size={14} />
                      </a>
                    </div>
                  </article>
                ))}
              </div>

              <Pagination
                currentPage={githubPage}
                totalPages={githubTotalPages}
                onPageChange={setGithubPage}
                totalItems={githubTotal}
                pageSize={PAGE_SIZE}
              />
            </>
          ) : (
            <div className="empty-state card">
              <Github size={44} className="empty-state-icon" />
              <h3 className="empty-state-title">No GitHub repositories found</h3>
              <p className="empty-state-desc">
                Try another search term such as "react", "vite", or "student portal".
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
