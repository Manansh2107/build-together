import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import bookmarksReducer from '../../store/slices/bookmarksSlice';
import { ToastProvider } from '../../context/ToastContext';
import { AppContext } from '../../context/AppContext';
import { MyProjects } from './MyProjects';

const mockUser = { id: 'u1', name: 'Manansh' };

const mockProjects = [
  {
    id: 'p1',
    ownerId: 'u1',
    title: 'Created Active App',
    description: 'Owned by current user.',
    category: 'Web Dev',
    technologies: ['React'],
    difficulty: 'Intermediate',
    teamSize: 4,
    members: [{ id: 'u1', name: 'Manansh', role: 'Lead' }],
    status: 'In Progress',
    progress: 50,
  },
  {
    id: 'p2',
    ownerId: 'u2',
    title: 'Joined Campus Tool',
    description: 'Joined as teammate.',
    category: 'Campus Life',
    technologies: ['Vite'],
    difficulty: 'Beginner',
    teamSize: 3,
    members: [
      { id: 'u2', name: 'Aarav', role: 'Lead' },
      { id: 'u1', name: 'Manansh', role: 'Developer' },
    ],
    status: 'Completed',
    progress: 100,
  },
  {
    id: 'p3',
    ownerId: 'u3',
    title: 'Bookmarked External Idea',
    description: 'Saved for later.',
    category: 'AI & Education',
    technologies: ['Python'],
    difficulty: 'Advanced',
    teamSize: 4,
    members: [{ id: 'u3', name: 'Riya', role: 'Lead' }],
    status: 'Open',
    progress: 20,
  },
];

const renderMyProjects = () => {
  const store = configureStore({
    reducer: { bookmarks: bookmarksReducer },
    preloadedState: {
      bookmarks: { savedProjectIds: ['p3'] },
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <ToastProvider>
          <AppContext.Provider value={{ currentUser: mockUser, projects: mockProjects }}>
            <MyProjects />
          </AppContext.Provider>
        </ToastProvider>
      </MemoryRouter>
    </Provider>
  );
};

describe('MyProjects', () => {
  it('switches between All Projects, Saved / Bookmarked, Created, Joined, and Completed buttons', () => {
    renderMyProjects();

    const allBtn = screen.getByRole('tab', { name: /All Projects/i });
    const savedBtn = screen.getByRole('tab', { name: /Saved \/ Bookmarked/i });
    const createdBtn = screen.getByRole('tab', { name: /Created/i });
    const joinedBtn = screen.getByRole('tab', { name: /Joined/i });
    const completedBtn = screen.getByRole('tab', { name: /Completed/i });

    expect(allBtn).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Created Active App')).toBeInTheDocument();
    expect(screen.getByText('Joined Campus Tool')).toBeInTheDocument();
    expect(screen.queryByText('Bookmarked External Idea')).not.toBeInTheDocument();

    fireEvent.click(savedBtn);
    expect(savedBtn).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Bookmarked External Idea')).toBeInTheDocument();
    expect(screen.queryByText('Created Active App')).not.toBeInTheDocument();

    fireEvent.click(createdBtn);
    expect(createdBtn).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Created Active App')).toBeInTheDocument();
    expect(screen.queryByText('Joined Campus Tool')).not.toBeInTheDocument();

    fireEvent.click(joinedBtn);
    expect(joinedBtn).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Joined Campus Tool')).toBeInTheDocument();
    expect(screen.queryByText('Created Active App')).not.toBeInTheDocument();

    fireEvent.click(completedBtn);
    expect(completedBtn).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Joined Campus Tool')).toBeInTheDocument();
    expect(screen.queryByText('Created Active App')).not.toBeInTheDocument();
  });
});
