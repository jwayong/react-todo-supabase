import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import App from '../App';

// Mock the entire supabase module
vi.mock('../lib/supabase', () => {
  const mockFrom = vi.fn();
  const chain = {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    eq: vi.fn(),
    order: vi.fn(),
  };

  // Each chain method returns the chain object for chaining
  Object.values(chain).forEach((fn) => {
    fn.mockReturnValue(chain);
  });

  // The final resolved value for select/insert/update queries
  chain.select.mockReturnValue(chain);
  chain.order.mockReturnValue(chain);
  chain.eq.mockReturnValue(chain);

  return {
    supabase: {
      from: mockFrom.mockReturnValue(chain),
    },
    // Expose chain for configuring return values in tests
    _chain: chain,
  };
});

// Import the mocked module to configure per-test behavior
const { supabase, _chain } = await import('../lib/supabase') as any;

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows loading state initially', () => {
    // Keep the query hanging so loading stays true
    _chain.order.mockReturnValue(new Promise(() => {}));
    _chain.select.mockReturnValue(_chain);

    render(<App />);

    expect(screen.getByText('Loading todos...')).toBeInTheDocument();
  });

  it('shows empty state when no todos exist', async () => {
    _chain.select.mockReturnValue(_chain);
    _chain.order.mockResolvedValue({ data: [], error: null });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('No todos yet. Add one above!')).toBeInTheDocument();
    });
  });

  it('renders todos after fetching', async () => {
    const mockTodos = [
      { id: '1', title: 'First', completed: false, created_at: '2024-01-01T00:00:00Z' },
      { id: '2', title: 'Second', completed: true, created_at: '2024-01-01T00:00:00Z' },
    ];

    _chain.select.mockReturnValue(_chain);
    _chain.order.mockResolvedValue({ data: mockTodos, error: null });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('First')).toBeInTheDocument();
      expect(screen.getByText('Second')).toBeInTheDocument();
    });
  });

  it('shows error when fetch fails', async () => {
    _chain.select.mockReturnValue(_chain);
    _chain.order.mockResolvedValue({ data: null, error: { message: 'Network error' } });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument();
    });
  });

  it('adds a new todo', async () => {
    // Initial fetch returns empty
    _chain.select.mockReturnValue(_chain);
    _chain.order.mockResolvedValue({ data: [], error: null });

    // Insert returns the new todo
    const newTodo = { id: '3', title: 'New task', completed: false, created_at: '2024-01-01T00:00:00Z' };
    _chain.insert.mockReturnValue(_chain);
    _chain.eq.mockResolvedValue(undefined); // fallback
    // For the insert().select().returns() chain
    const insertChain = {
      select: vi.fn().mockReturnValue({
        returns: vi.fn().mockResolvedValue({ data: [newTodo], error: null }),
      }),
    };
    supabase.from.mockImplementation((table: string) => {
      if (table === 'todos') {
        const c = {
          select: vi.fn().mockReturnValue({
            order: vi.fn().mockResolvedValue({ data: [], error: null }),
          }),
          insert: vi.fn().mockReturnValue(insertChain),
          update: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                returns: vi.fn().mockResolvedValue({ data: null, error: null }),
              }),
            }),
          }),
          delete: vi.fn().mockReturnValue({
            eq: vi.fn().mockResolvedValue({ error: null }),
          }),
        };
        return c;
      }
      return {};
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('No todos yet. Add one above!')).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText('What needs to be done?');
    await userEvent.type(input, 'New task{Enter}');

    await waitFor(() => {
      expect(screen.getByText('New task')).toBeInTheDocument();
    });
    expect(screen.queryByText('No todos yet. Add one above!')).not.toBeInTheDocument();
  });

  it('renders the heading and subtitle', async () => {
    _chain.select.mockReturnValue(_chain);
    _chain.order.mockResolvedValue({ data: [], error: null });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('TODO App')).toBeInTheDocument();
      expect(screen.getByText('Powered by React + Supabase')).toBeInTheDocument();
    });
  });
});
