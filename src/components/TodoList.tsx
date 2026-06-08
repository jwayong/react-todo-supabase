import type { Todo } from '../types/todo';
import TodoItem from './TodoItem';
import './TodoList.css';

interface TodoListProps {
  todos: Todo[];
  onToggle: (todo: Todo) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit: (todo: Todo, newTitle: string) => Promise<void>;
}

export default function TodoList({ todos, onToggle, onDelete, onEdit }: TodoListProps) {
  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <div className="todo-list-container">
      <ul className="todo-list">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))}
      </ul>
      <p className="count">
        {remaining} remaining out of {todos.length} todos
      </p>
    </div>
  );
}
