import React, { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:8000/todos/';

export function App() {
  const [todos, setTodos] = useState([]);
  const [todoInput, setTodoInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTodos = async () => {
    try {
      setError(null);
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error('Failed to fetch TODOs');
      }
      const data = await response.json();
      setTodos(data);
    } catch (err) {
      console.error('Error fetching todos:', err);
      setError('Could not connect to backend server.');
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!todoInput.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description: todoInput.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to create TODO');
      }

      setTodoInput('');
      await fetchTodos();
    } catch (err) {
      console.error('Error adding todo:', err);
      setError('Failed to add TODO.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App" style={{ padding: '2rem', maxWidth: '600px', margin: '0 auto' }}>
      {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

      <div>
        <h1>List of TODOs</h1>
        {todos.length === 0 ? (
          <p>No TODOs yet.</p>
        ) : (
          <ul style={{ textAlign: 'left' }}>
            {todos.map((item) => (
              <li key={item.id || Math.random()}>{item.description}</li>
            ))}
          </ul>
        )}
      </div>

      <div style={{ marginTop: '2rem' }}>
        <h1>Create a ToDo</h1>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="todo">ToDo: </label>
            <input
              id="todo"
              type="text"
              value={todoInput}
              onChange={(e) => setTodoInput(e.target.value)}
              placeholder="Enter todo item..."
              disabled={loading}
              style={{ padding: '0.4rem', width: '60%' }}
            />
          </div>
          <div style={{ marginTop: '10px' }}>
            <button type="submit" disabled={loading} style={{ padding: '0.4rem 1rem' }}>
              {loading ? 'Adding...' : 'Add ToDo!'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;