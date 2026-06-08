import { useState, useEffect, useCallback } from 'react';
import { supabase } from './lib/supabase';
import type { Todo } from './types/todo';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import './App.css';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    setError('');
    const { data, error: fetchError } = await supabase
      .from('todos')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setTodos(data as Todo[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const addTodo = async (title: string) => {
    const { data, error: insertError } = await supabase
      .from('todos')
      .insert({ title })
      .select()
      .returns<Todo[]>();

    if (insertError) {
      setError(insertError.message);
      return;
    }
    if (data) {
      setTodos((prev) => [data[0], ...prev]);
    }
    setError('');
  };

  const toggleTodo = async (todo: Todo) => {
    const { data, error: updateError } = await supabase
      .from('todos')
      .update({ completed: !todo.completed })
      .eq('id', todo.id)
      .select()
      .returns<Todo[]>();

    if (updateError) {
      setError(updateError.message);
      return;
    }
    if (data) {
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? data[0] : t)));
    }
  };

  const deleteTodo = async (id: string) => {
    const { error: deleteError } = await supabase.from('todos').delete().eq('id', id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const editTodo = async (todo: Todo, newTitle: string) => {
    const { data, error: updateError } = await supabase
      .from('todos')
      .update({ title: newTitle })
      .eq('id', todo.id)
      .select()
      .returns<Todo[]>();

    if (updateError) {
      setError(updateError.message);
      return;
    }
    if (data) {
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? data[0] : t)));
    }
  };

  return (
    <div className="app">
      <h1>TODO App</h1>
      <p className="subtitle">Powered by React + Supabase</p>

      <TodoForm onAdd={addTodo} disabled={loading} />

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="loading">Loading todos...</p>
      ) : todos.length === 0 ? (
        <p className="empty">No todos yet. Add one above!</p>
      ) : (
        <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} onEdit={editTodo} />
      )}
    </div>
  );
}
