import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';
import './FilterBar.css';

export const FilterBar = ({
  category = 'All',
  onCategoryChange,
  difficulty = 'All',
  onDifficultyChange,
  status = 'All',
  onStatusChange,
  sortBy = 'newest',
  onSortChange,
  onReset,
  availableCategories = []
}) => {
  const defaultCategories = [
    'AI & Education',
    'Campus Tech',
    'Health & Fitness',
    'Developer Tools',
    'Sustainability',
    'Academic Research',
    'Education',
    'Campus Life',
    'Productivity',
    'General'
  ];
  const categories = ['All', ...Array.from(new Set([...availableCategories, ...defaultCategories]))];
  const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];
  const statuses = ['All', 'Open', 'In Progress', 'Completed'];
  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'progress-desc', label: 'Highest Progress' },
    { value: 'slots-desc', label: 'Most Open Slots' },
    { value: 'title-asc', label: 'Title (A–Z)' },
  ];

  const hasActiveFilters =
    category !== 'All' || difficulty !== 'All' || status !== 'All' || (onSortChange && sortBy !== 'newest');

  return (
    <div className="filter-bar">
      <div className="filter-header">
        <Filter size={16} className="filter-title-icon" />
        <span className="filter-title">Filters:</span>
      </div>

      <div className="filter-controls">
        <div className="filter-item">
          <label htmlFor="filter-category" className="filter-label">Category</label>
          <select
            id="filter-category"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="filter-select"
          >
            {categories.map((cat, i) => (
              <option key={i} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="filter-difficulty" className="filter-label">Difficulty</label>
          <select
            id="filter-difficulty"
            value={difficulty}
            onChange={(e) => onDifficultyChange(e.target.value)}
            className="filter-select"
          >
            {difficulties.map((diff, i) => (
              <option key={i} value={diff}>{diff}</option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <label htmlFor="filter-status" className="filter-label">Status</label>
          <select
            id="filter-status"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="filter-select"
          >
            {statuses.map((stat, i) => (
              <option key={i} value={stat}>{stat}</option>
            ))}
          </select>
        </div>

        {onSortChange && (
          <div className="filter-item">
            <label htmlFor="filter-sort" className="filter-label">Sort By</label>
            <select
              id="filter-sort"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="filter-select"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        )}

        {hasActiveFilters && (
          <button
            type="button"
            className="filter-reset-btn"
            onClick={onReset}
            title="Reset filters"
          >
            <RotateCcw size={14} /> Reset
          </button>
        )}
      </div>
    </div>
  );
};
