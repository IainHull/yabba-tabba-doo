import * as React from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import IconButton from '@mui/material/IconButton';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { Todo, createTodo, listOfTodo } from './Todo';
import EditTodo from './EditTodo';
import TodoListItem from './TodoListItem';
import SearchAppBar from './SearchBar';

export default function App2() {
    enum Mode { Add = "Add", Edit = "Edit" , View = "View" } 

    const [search, setSearch] = React.useState<string>("");
    const [todos, setTodos] = React.useState<Todo[]>([]);
    const [mode, setMode] = React.useState<Mode>(Mode.Add);
    const [editTodo, setEditTodo] = React.useState<Todo>(createTodo({}));

    // Test:   '1 2 "333 4" 55 6    "77" 8 999'
    // Result: ["1", "2", "4", "55", "6", "7", "8", "999"]
    function tokenise(text: string): string[] {
        const regexp = /"([^"]*)"|(\S+)/g;
        const array = [...text.matchAll(regexp)];
        return array.map((arr) => arr[1] || arr[2]);
    }

    const tokenisedSearch = React.useMemo<string[]>(() => {
        const tokens = tokenise(search)
        console.log("Search Tokens: " + tokens)
        return tokens;
    }, [search]);

    function isVisible(todo: Todo): boolean {
        if (search === "") { 
            return true;
        } else {
            return tokenisedSearch.some((token) => {
                const upperToken = token.toUpperCase()
                return todo.title.toUpperCase().includes(upperToken) || todo.description.toUpperCase().includes(upperToken);
            });
        }
    }

    const visibleTodos = React.useMemo<Todo[]>(() => {
        return Array.from(todos).filter(isVisible)
    }, [search, todos]);

    function updateTodos(newTodos: Todo[]) {
        // update the state
        setTodos([...newTodos]);
        chrome.storage.local.set({ tasks: todos }).then(() => console.log("tasks saved " + JSON.stringify(todos)));
    }

    const handleDelete = (id: number) => {
        const index = todos.findIndex((todo) => todo.id === id);
        updateTodos(Array.from(todos).splice(index, 1))
    };

    const handleSelect= (id: number) => {
        const selectedTodo = todos.find((todo) => todo.id === id);
        if (selectedTodo) {
            setMode(Mode.Edit);
            setEditTodo(selectedTodo);
        }
    };

    const handleAdd = (todo: Todo) => {
        console.log("handleAdd Old todos " + JSON.stringify(todos))
        // add todo to the state
        const newTodos = [todo, ...todos];
        setMode(Mode.View);

        updateTodos([todo, ...todos])
    };

    const handleUpdate = (todo: Todo) => {
        console.log("handleUpdate Old todos " + JSON.stringify(todos))
        // add todo to the state
        setMode(Mode.View);

        updateTodos(Array.from(todos).map((t) => (t.id === todo.id) ? todo : t));
    };

    const queryOptions = { active: true, lastFocusedWindow: true };
    // `tab` will either be a `tabs.Tab` instance or `undefined`.

    React.useEffect(() => {
        const retrieveState = async () => {
            const data = await chrome.storage.local.get(["tasks"]);
            console.log("Restoring " + JSON.stringify(data));
            const newTodos = listOfTodo(data.tasks);
            if (newTodos) {
                setTodos(newTodos);
            }

            const [tab] = await chrome.tabs.query(queryOptions);
            if (tab) {
                console.log("Looking up tab " + tab.url + " in " + newTodos.map((t) => t.url).join(', '))
                const existingTodo = newTodos.find((t) => t.url === tab.url)
                if (existingTodo) {
                    setEditTodo(existingTodo);
                    setMode(Mode.Edit);
                } else {
                    setEditTodo(createTodo({ url: tab.url, title: tab.title, favIconUrl: tab.favIconUrl }))
                    setMode(Mode.Add);
                }
            }
            console.log("Current Todo " + JSON.stringify(editTodo));
        }

        retrieveState().catch(console.error);
    }, []);

    function renderEdit() {
        if (mode === Mode.Add) {
            return <EditTodo key={editTodo.id} todo={editTodo} action={handleAdd} mode="Add"/>;
        } else {
            return null;
        }
    }

    return (
        <div>
            <SearchAppBar searchText={search} onSearchChange={setSearch} />
            <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
                { renderEdit() }
                {visibleTodos.map((t) => {
                    if (mode === Mode.Edit && editTodo.id === t.id) {
                        return (<EditTodo key={editTodo.id} todo={editTodo} action={handleUpdate} mode="Update" />);
                    } else {
                        return (<TodoListItem todo={t} onDelete={handleDelete} onClick={handleSelect} />);
                    }
                })}
            </List>
        </div>
    );
}