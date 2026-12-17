import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AppContext } from '../../context/AppContext';
import { Notifications } from './Notifications';

const mockNotifications = [
  {
    id: 'n1',
    title: 'Team Invitation',
    message: 'You were invited to AI Study Planner.',
    timestamp: '2 hours ago',
    read: false,
    type: 'invite',
  },
  {
    id: 'n2',
    title: 'Task Completed',
    message: 'Setup script finished.',
    timestamp: '1 day ago',
    read: true,
    type: 'task',
  },
];

describe('Notifications', () => {
  it('switches between All Notifications and Unread filter buttons', () => {
    render(
      <AppContext.Provider
        value={{
          notifications: mockNotifications,
          markNotificationRead: jest.fn(),
          markAllNotificationsRead: jest.fn(),
        }}
      >
        <Notifications />
      </AppContext.Provider>
    );

    const allBtn = screen.getByRole('tab', { name: /All Notifications/i });
    const unreadBtn = screen.getByRole('tab', { name: /Unread/i });

    expect(allBtn).toHaveAttribute('aria-selected', 'true');
    expect(unreadBtn).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByText('Team Invitation')).toBeInTheDocument();
    expect(screen.getByText('Task Completed')).toBeInTheDocument();

    fireEvent.click(unreadBtn);

    expect(allBtn).toHaveAttribute('aria-selected', 'false');
    expect(unreadBtn).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Team Invitation')).toBeInTheDocument();
    expect(screen.queryByText('Task Completed')).not.toBeInTheDocument();

    fireEvent.click(allBtn);

    expect(allBtn).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Task Completed')).toBeInTheDocument();
  });
});
