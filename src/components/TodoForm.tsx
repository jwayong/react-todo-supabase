import { useState } from 'react';
import './TodoForm.css';

interface TodoFormProps {
  onAdd: (title: string) => Promise<void>;
  disabled: boolean;
}

export default function TodoForm({ onAdd, disabled }: TodoFormProps) {
  const [title, setTitle] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    await onAdd(trimmed);
    setTitle('');
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        disabled={disabled}
        className="todo-input"
      />
      <button type="submit" disabled={!title.trim() || disabled} className="add-btn">
        Add
      </button>
    </form>
  );
}
