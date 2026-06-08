import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import TodoForm from '../TodoForm';

describe('TodoForm', () => {
  it('renders an input and Add button', () => {
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} disabled={false} />);

    expect(screen.getByPlaceholderText('What needs to be done?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add/i })).toBeInTheDocument();
  });

  it('disables input and button when disabled prop is true', () => {
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} disabled={true} />);

    expect(screen.getByPlaceholderText('What needs to be done?')).toBeDisabled();
    expect(screen.getByRole('button', { name: /add/i })).toBeDisabled();
  });

  it('disables Add button when input is empty', () => {
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} disabled={false} />);

    expect(screen.getByRole('button', { name: /add/i })).toBeDisabled();
  });

  it('enables Add button when input has text', async () => {
    const onAdd = vi.fn();
    render(<TodoForm onAdd={onAdd} disabled={false} />);

    const input = screen.getByPlaceholderText('What needs to be done?');
    await userEvent.type(input, 'Buy groceries');

    expect(screen.getByRole('button', { name: /add/i })).toBeEnabled();
  });

  it('calls onAdd with trimmed title on form submit', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<TodoForm onAdd={onAdd} disabled={false} />);

    const input = screen.getByPlaceholderText('What needs to be done?');
    await userEvent.type(input, '  Buy groceries  ');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith('Buy groceries');
  });

  it('does not call onAdd when input is only whitespace', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<TodoForm onAdd={onAdd} disabled={false} />);

    const input = screen.getByPlaceholderText('What needs to be done?');
    await userEvent.type(input, '   ');
    // Button stays disabled for whitespace-only input
    expect(screen.getByRole('button', { name: /add/i })).toBeDisabled();
  });

  it('clears input after successful submission', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<TodoForm onAdd={onAdd} disabled={false} />);

    const input = screen.getByPlaceholderText('What needs to be done?');
    await userEvent.type(input, 'New task');
    await userEvent.click(screen.getByRole('button', { name: /add/i }));

    expect(input).toHaveValue('');
  });

  it('submits on Enter key', async () => {
    const onAdd = vi.fn().mockResolvedValue(undefined);
    render(<TodoForm onAdd={onAdd} disabled={false} />);

    const input = screen.getByPlaceholderText('What needs to be done?');
    await userEvent.type(input, 'Test todo{Enter}');

    expect(onAdd).toHaveBeenCalledWith('Test todo');
  });
});
