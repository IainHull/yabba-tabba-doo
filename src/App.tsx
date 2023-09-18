import React, { ChangeEventHandler, useEffect, useState } from 'react';
import logo from './logo.svg';
import './App.css';
import { Todo, createTodo, listOfTodo } from './Todo';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditTodo from './EditTodo';


function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState<Todo>(createTodo({}));

  const handleChangeChecked = (todo: Todo) => {
      // index of the todo
      const index = todos.indexOf(todo);

      // change todo completed status
      todo.isCompleted = !todo.isCompleted;

      // then we need to replace it with one in todos
      todos.splice(index, 1, todo);

      // update the state
      setTodos([...todos]);
  };

  const handleDelete = (id: number) => {
      // find index of todo from id
      const index = todos.findIndex((todo) => todo.id === id);

      // remove todo
      todos.splice(index, 1);

      // update the state
      setTodos([...todos]);
      chrome.storage.local.set({tasks: todos}).then( () => console.log("tasks saved " + JSON.stringify(todos)));
  };

  const handleAdd = (todo: Todo) => {
      console.log("Old todos " + JSON.stringify(todos))
      // add todo to the state
      const newTodos = [todo, ...todos];
      setTodos(newTodos);

      console.log("New todos " + JSON.stringify(newTodos));

      chrome.storage.local.set({tasks: newTodos}).then( () => console.log("tasks saved " + JSON.stringify(newTodos)));
  };


  const queryOptions = { active: true, lastFocusedWindow: true };
  // `tab` will either be a `tabs.Tab` instance or `undefined`.

  useEffect(() => {
    const retrieveState = async () => {
      const [tab] = await chrome.tabs.query(queryOptions);
      console.log("Current tab " + JSON.stringify(tab));

      if (tab) {
        setNewTodo(createTodo({url: tab.url, title: tab.title, favIconUrl: tab.favIconUrl}))
      }

      const data = await chrome.storage.local.get(["tasks"]);
      console.log("Restoring " + JSON.stringify(data));
      const tasks = listOfTodo(data.tasks);
      if (tasks) {
        setTodos(tasks);
      }
    }

    retrieveState().catch(console.error);
  }, []);

  return (
      <div>{/* 
          <EditTodo todo={newTodo} action={handleAdd} mode="Add"/>
*/}
          <ul>
              {todos.map((todo) => (
                  <li key={todo.id}>
                      <div><a href={todo.url}>{todo.title}</a></div>
                      <div>{todo.description}</div>
                      <input
                          type="checkbox"
                          checked={todo.isCompleted}
                          onChange={() => handleChangeChecked(todo)}
                      />
                      <button onClick={() => handleDelete(todo.id)}>Remove</button>
                  </li>
              ))}
          </ul>
      </div>
  );
}

export default App;
