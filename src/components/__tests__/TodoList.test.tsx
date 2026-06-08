import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import TodoList from '../TodoList';
import type { Todo } from '../../types/todo';

const mockTodos: Todo[] = [
  { id: '1', title: 'First todo', completed: false, created_at: '2024-01-01T00:00:00Z' },
  { id: '2', title: 'Second todo', completed: true, created_at: '2024-01-01T00:00:00Z' },
  { id: '3', title: 'Third todo', completed: false, created_at: '2024-01-01T00:00:00Z' },
];

const defaultProps = {
  onToggle: vi.fn().mockResolvedValue(undefined),
  onDelete: vi.fn().mockResolvedValue(undefined),
  onEdit: vi.fn().mockResolvedValue(undefined),
};

describe('TodoList', () => {
  it('renders all todos', () => {
    render(<TodoList todos={mockTodos} {...defaultProps} />);

    expect(screen.getByText('First todo')).toBeInTheDocument();
    expect(screen.getByText('Second todo')).toBeInTheDocument();
    expect(screen.getByText('Third todo')).toBeInTheDocument();
  });

  it('renders correct remaining count', () => {
    render(<TodoList todos={mockTodos} {...defaultProps} />);

    // 2 incomplete out of 3
    expect(screen.getByText('2 remaining out of 3 todos')).toBeInTheDocument();
  });

  it('shows 0 remaining when all todos are completed', () => {
    const allCompleted: Todo[] = [
      { id: '1', title: 'Done 1', completed: true, created_at: '2024-01-01T00:00:00Z' },
      { id: '2', title: 'Done 2', completed: true, created_at: '2024-01-01T00:00:00Z' },
    ];

    render(<TodoList todos={allCompleted} {...defaultProps} />);

    expect(screen.getByText('0 remaining out of 2 todos')).toBeInTheDocument();
  });

  it('renders nothing when todos array is empty', () => {
    render(<TodoList todos={[]} {...defaultProps} />);

    expect(screen.getByText('0 remaining out of 0 todos')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('renders correct number of checkboxes', () => {
    render(<TodoList todos={mockTodos} {...defaultProps} />);

    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
  });

  it('renders correct number of edit and delete buttons', () => {
    render(<TodoList todos={mockTodos} {...defaultProps} />);

    expect(screen.getAllByTitle('Edit')).toHaveLength(3);
    expect(screen.getAllByTitle('Delete')).toHaveLength(3);
  });
});
