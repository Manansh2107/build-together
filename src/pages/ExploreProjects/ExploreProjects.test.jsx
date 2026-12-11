import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import bookmarksReducer from '../../store/slices/bookmarksSlice';
import { ToastProvider } from '../../context/ToastContext';
import { AppContext } from '../../context/AppContext';
import { ExploreProjects } from './ExploreProjects';

const mockProjects = [
  {
    id: 'p1',
    title: 'AI Study Planner',
    description: 'Smart planner for university exams.',
    category: 'AI & Education',
    technologies: ['React', 'Python'],
    difficulty: 'Intermediate',
    teamSize: 4,
    members: [{ id: 'u1', name: 'Manansh', role: 'Lead' }],
    status: 'Open',
    progress: 40,
  },
  {
    id: 'p2',
    title: 'Campus Event Hub',
    description: 'Discover hackathons and club workshops.',
    category: 'Campus Life',
    technologies: ['Vite', 'CSS3'],
    difficulty: 'Beginner',
    teamSize: 3,
    members: [{ id: 'u2', name: 'Aarav', role: 'Lead' }],
    status: 'In Progress',
    progress: 75,
  },
];

const renderExplore = () => {
  const store = configureStore({
    reducer: { bookmarks: bookmarksReducer },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <ToastProvider>
          <AppContext.Provider value={{ projects: mockProjects }}>
            <ExploreProjects />
          </AppContext.Provider>
        </ToastProvider>
      </MemoryRouter>
    </Provider>
  );
};

describe('ExploreProjects', () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('filters student projects by category and shows empty state when none match', () => {
    renderExplore();
    expect(screen.getByText('AI Study Planner')).toBeInTheDocument();
    expect(screen.getByText('Campus Event Hub')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Category/i), {
      target: { value: 'AI & Education' },
    });

    expect(screen.getByText('AI Study Planner')).toBeInTheDocument();
    expect(screen.queryByText('Campus Event Hub')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Status/i), {
      target: { value: 'Completed' },
    });
    expect(screen.getByText(/No matching projects found/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset Filters/i }));
    expect(screen.getByText('Campus Event Hub')).toBeInTheDocument();
  });

  it('debounces search input before filtering projects', () => {
    jest.useFakeTimers();
    renderExplore();

    const searchInput = screen.getByPlaceholderText(/Search by project name/i);
    fireEvent.change(searchInput, { target: { value: 'Hackathons' } });

    act(() => {
      jest.advanceTimersByTime(350);
    });

    expect(screen.getByText('Campus Event Hub')).toBeInTheDocument();
    expect(screen.queryByText('AI Study Planner')).not.toBeInTheDocument();
  });

  it('fetches GitHub repositories on the Open-Source tab and recovers via Retry on error', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        json: async () => ({}),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          total_count: 1,
          items: [
            {
              id: 99,
              full_name: 'facebook/react',
              description: 'A declarative JavaScript library for building UIs.',
              language: 'JavaScript',
              stargazers_count: 220000,
              forks_count: 45000,
              html_url: 'https://github.com/facebook/react',
            },
          ],
        }),
      });

    renderExplore();

    fireEvent.click(screen.getByRole('tab', { name: /Open-Source GitHub Inspiration/i }));

    await waitFor(() => {
      expect(screen.getByText(/Unable to Fetch Repositories/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry Request/i }));

    await waitFor(() => {
      expect(screen.getByText('facebook/react')).toBeInTheDocument();
    });
  });
});
