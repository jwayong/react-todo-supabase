import { useState, useRef, useEffect } from 'react';
import type { Todo } from '../types/todo';
import './TodoItem.css';

interface TodoItemProps {
  todo: Todo;
  onToggle: (todo: Todo) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit: (todo: Todo, newTitle: string) => Promise<void>;
}

export default function TodoItem({ todo, onToggle, onDelete, onEdit }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const startEditing = () => {
    setEditTitle(todo.title);
    setIsEditing(true);
  };

  const saveEdit = async () => {
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    if (trimmed === todo.title) {
      setIsEditing(false);
      return;
    }
    await onEdit(todo, trimmed);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEdit();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditTitle(todo.title);
    }
  };

  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      <label className="todo-label">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo)}
          className="todo-checkbox"
        />
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={saveEdit}
            onKeyDown={handleKeyDown}
            className="edit-input"
          />
        ) : (
          <span
            className="todo-title"
            role="button"
            tabIndex={0}
            onDoubleClick={startEditing}
            onKeyDown={(e) => e.key === 'Enter' && startEditing()}
          >
            {todo.title}
          </span>
        )}
      </label>
      {!isEditing && (
        <div className="todo-actions">
          <button className="edit-btn" onClick={startEditing} title="Edit">
            &#9998;
          </button>
          <button className="delete-btn" onClick={() => onDelete(todo.id)} title="Delete">
            &times;
          </button>
        </div>
      )}
    </li>
  );
}
