import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TaskCard } from './TaskCard';

const sampleTask = {
  id: 'task-1',
  projectId: 'proj-1',
  title: 'Build responsive navbar',
  status: 'pending',
  priority: 'High',
  assignee: 'Manansh Goyal',
};

describe('TaskCard', () => {
  it('renders task title, priority, and assignee', () => {
    render(<TaskCard task={sampleTask} onToggleStatus={jest.fn()} onDelete={jest.fn()} />);
    expect(screen.getByText('Build responsive navbar')).toBeInTheDocument();
    expect(screen.getByText('High Priority')).toBeInTheDocument();
    expect(screen.getByText('Manansh Goyal')).toBeInTheDocument();
  });

  it('calls onToggleStatus when checkbox button is clicked', () => {
    const handleToggle = jest.fn();
    render(<TaskCard task={sampleTask} onToggleStatus={handleToggle} />);
    fireEvent.click(screen.getByRole('button', { name: /mark task complete/i }));
    expect(handleToggle).toHaveBeenCalledWith('task-1');
  });

  it('supports inline editing and calls onEdit with updated fields', () => {
    const handleEdit = jest.fn();
    render(<TaskCard task={sampleTask} onToggleStatus={jest.fn()} onEdit={handleEdit} />);

    fireEvent.click(screen.getByRole('button', { name: /edit task/i }));

    const titleInput = screen.getByLabelText(/edit task title/i);
    fireEvent.change(titleInput, { target: { value: 'Refine accessible navbar' } });

    const prioritySelect = screen.getByLabelText(/edit task priority/i);
    fireEvent.change(prioritySelect, { target: { value: 'Medium' } });

    fireEvent.click(screen.getByRole('button', { name: /save task/i }));
    expect(handleEdit).toHaveBeenCalledWith('task-1', {
      title: 'Refine accessible navbar',
      priority: 'Medium',
    });
  });

  it('calls onDelete when delete button is clicked', () => {
    const handleDelete = jest.fn();
    render(<TaskCard task={sampleTask} onToggleStatus={jest.fn()} onDelete={handleDelete} />);
    fireEvent.click(screen.getByRole('button', { name: /delete task/i }));
    expect(handleDelete).toHaveBeenCalledWith('task-1');
  });
});
