import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import TodoItem from '../TodoItem';
import type { Todo } from '../../types/todo';

const mockTodo: Todo = {
  id: '1',
  title: 'Buy groceries',
  completed: false,
  created_at: '2024-01-01T00:00:00Z',
};

const completedTodo: Todo = {
  id: '2',
  title: 'Done task',
  completed: true,
  created_at: '2024-01-01T00:00:00Z',
};

const defaultProps = {
  onToggle: vi.fn().mockResolvedValue(undefined),
  onDelete: vi.fn().mockResolvedValue(undefined),
  onEdit: vi.fn().mockResolvedValue(undefined),
};

describe('TodoItem', () => {
  it('renders the todo title', () => {
    render(<TodoItem todo={mockTodo} {...defaultProps} />);
    expect(screen.getByText('Buy groceries')).toBeInTheDocument();
  });

  it('renders a checkbox reflecting the completed state', () => {
    const { rerender } = render(<TodoItem todo={mockTodo} {...defaultProps} />);
    expect(screen.getByRole('checkbox')).not.toBeChecked();

    rerender(<TodoItem todo={completedTodo} {...defaultProps} />);
    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('applies completed class when todo is completed', () => {
    const { container } = render(<TodoItem todo={completedTodo} {...defaultProps} />);
    expect(container.firstChild).toHaveClass('completed');
  });

  it('does not apply completed class for incomplete todo', () => {
    const { container } = render(<TodoItem todo={mockTodo} {...defaultProps} />);
    expect(container.firstChild).not.toHaveClass('completed');
  });

  it('calls onToggle when checkbox is clicked', async () => {
    const onToggle = vi.fn().mockResolvedValue(undefined);
    render(<TodoItem todo={mockTodo} onToggle={onToggle} onDelete={defaultProps.onDelete} onEdit={defaultProps.onEdit} />);

    await userEvent.click(screen.getByRole('checkbox'));
    expect(onToggle).toHaveBeenCalledWith(mockTodo);
  });

  it('calls onDelete when delete button is clicked', async () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);
    render(<TodoItem todo={mockTodo} onToggle={defaultProps.onToggle} onDelete={onDelete} onEdit={defaultProps.onEdit} />);

    await userEvent.click(screen.getByTitle('Delete'));
    expect(onDelete).toHaveBeenCalledWith('1');
  });

  it('enters edit mode when edit button is clicked', async () => {
    render(<TodoItem todo={mockTodo} {...defaultProps} />);

    await userEvent.click(screen.getByTitle('Edit'));

    // Title span is replaced by an edit input
    expect(screen.queryByText('Buy groceries')).not.toBeInTheDocument();
    expect(screen.getByDisplayValue('Buy groceries')).toBeInTheDocument();
    expect(screen.queryByTitle('Edit')).not.toBeInTheDocument(); // edit/delete buttons hidden
  });

  it('enters edit mode on double-click of title', async () => {
    render(<TodoItem todo={mockTodo} {...defaultProps} />);

    await userEvent.dblClick(screen.getByText('Buy groceries'));

    expect(screen.getByDisplayValue('Buy groceries')).toBeInTheDocument();
  });

  it('calls onEdit and exits edit mode on Enter key', async () => {
    const onEdit = vi.fn().mockResolvedValue(undefined);
    render(<TodoItem todo={mockTodo} onToggle={defaultProps.onToggle} onDelete={defaultProps.onDelete} onEdit={onEdit} />);

    await userEvent.dblClick(screen.getByText('Buy groceries'));
    const editInput = screen.getByDisplayValue('Buy groceries');

    await userEvent.clear(editInput);
    await userEvent.type(editInput, 'Updated title{Enter}');

    expect(onEdit).toHaveBeenCalledWith(mockTodo, 'Updated title');
  });

  it('cancels edit on Escape key without calling onEdit', async () => {
    const onEdit = vi.fn().mockResolvedValue(undefined);
    render(<TodoItem todo={mockTodo} onToggle={defaultProps.onToggle} onDelete={defaultProps.onDelete} onEdit={onEdit} />);

    await userEvent.dblClick(screen.getByText('Buy groceries'));
    const editInput = screen.getByDisplayValue('Buy groceries');

    await userEvent.clear(editInput);
    await userEvent.type(editInput, 'Changed{Escape}');

    expect(onEdit).not.toHaveBeenCalled();
    // Back to display mode
    expect(screen.getByText('Buy groceries')).toBeInTheDocument();
  });

  it('saves on blur', async () => {
    const onEdit = vi.fn().mockResolvedValue(undefined);
    render(<TodoItem todo={mockTodo} onToggle={defaultProps.onToggle} onDelete={defaultProps.onDelete} onEdit={onEdit} />);

    await userEvent.dblClick(screen.getByText('Buy groceries'));
    const editInput = screen.getByDisplayValue('Buy groceries');

    await userEvent.clear(editInput);
    await userEvent.type(editInput, 'New title');
    await userEvent.tab(); // triggers blur

    expect(onEdit).toHaveBeenCalledWith(mockTodo, 'New title');
  });

  it('does not call onEdit if title has not changed', async () => {
    const onEdit = vi.fn().mockResolvedValue(undefined);
    render(<TodoItem todo={mockTodo} onToggle={defaultProps.onToggle} onDelete={defaultProps.onDelete} onEdit={onEdit} />);

    await userEvent.dblClick(screen.getByText('Buy groceries'));

    // Immediately trigger blur without changing the value
    await userEvent.tab();

    expect(onEdit).not.toHaveBeenCalled();
  });
});
