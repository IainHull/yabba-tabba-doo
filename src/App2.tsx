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
import { Todo, createTodo, listOfTodo, updateTodo } from './Todo';
import EditTodo from './EditTodo';
import TodoListItem from './TodoListItem';
import SearchAppBar from './SearchBar';
import { useHotkeys } from 'react-hotkeys-hook';
import { Divider, ListItemIcon, MenuItem, SpeedDial, SpeedDialAction, SpeedDialIcon } from '@mui/material';
import { FileDownload, FileUpload } from '@mui/icons-material';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import { HotkeyCallback, HotkeysEvent } from 'react-hotkeys-hook/dist/types';

export default function App2() {
    enum Mode { Add = "Add", Edit = "Edit" , View = "View" } 

    const [search, setSearch] = React.useState<string>("");
    const [selectedTags, setSelectedTags] = React.useState<Set<string>>(new Set())
    const [todos, setTodos] = React.useState<Todo[]>([]);
    const [mode, setMode] = React.useState<Mode>(Mode.Add);
    const [index, setIndex] = React.useState<number>(-1)
    const [tab, setTab] = React.useState<chrome.tabs.Tab | null>(null);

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

    const tags = React.useMemo<[string, number][]>(() => {
        const map = new Map<string, number>();
        todos.forEach((todo) => {
            todo.tags.forEach((tag) => {
                const value = map.get(tag)
                if (value) map.set(tag, value + 1);
                else map.set(tag, 1);
            });
        });

        const arr = Array.of<[string, number]>(...map.entries());
        arr.sort(([tag1, _count1], [tag2, _count2]) => {
            return tag1.localeCompare(tag2)
        });
        console.log("Tags " + JSON.stringify(arr));

        return arr;
    }, [todos]);

    function isVisibleSearch(todo: Todo): boolean {
        if (search === "") { 
            return true;
        } else {
            return tokenisedSearch.some((token) => {
                const upperToken = token.toUpperCase()
                return todo.title.toUpperCase().includes(upperToken) || todo.description.toUpperCase().includes(upperToken);
            });
        }
    }

    function isVisibleTags(todo: Todo): boolean {
        if (selectedTags.size === 0) { 
            return true;
        } else {
            return Array.of(...selectedTags.keys()).some((tag) => {
                return todo.tags.includes(tag);
            });
        }
    }
    function isVisible(todo: Todo): boolean {
        return isVisibleSearch(todo) && isVisibleTags(todo);
    }

    const visibleTodos = React.useMemo<Todo[]>(() => {
        return Array.from(todos).filter(isVisible)
    }, [search, selectedTags, todos]);


    const editTodo = React.useMemo<Todo>(() => {
        if (index >=0 && index < visibleTodos.length) {
            return todos[index];
        } else if (tab !== null) {
            return createTodo({ url: tab.url, title: tab.title, favIconUrl: tab.favIconUrl });
        } else {
            return createTodo({});
        }
    }, [index, visibleTodos, todos, tab]);

    function saveTodos(newTodos: Todo[]) {
        // update the state
        setTodos([...newTodos]);
        chrome.storage.local.set({ tasks: newTodos }).then(() => console.log("tasks saved " + JSON.stringify(todos)));
    }

    function saveSelectedTags(newSelectedTags: Set<string>) {
        // update the state
        setSelectedTags(newSelectedTags);
        const arr = Array.of(...newSelectedTags.keys())
        chrome.storage.local.set({ selectedTags: arr }).then(() => console.log("se saved " + JSON.stringify(arr)));
    }

    const handleDelete = (id: number) => {
        const index = todos.findIndex((todo) => todo.id === id);
        const newTodo = Array.from(todos);
        newTodo.splice(index, 1);
        saveTodos(newTodo);
    };

    const handleSelect= (id: number) => {
        const newIndex = todos.findIndex((todo) => todo.id === id);
        if (newIndex >= 0) {
            setMode(Mode.Edit);
            setIndex(newIndex);
        }
    };

    const handleComplete= (id: number) => {
        const newIndex = todos.findIndex((todo) => todo.id === id);
        if (newIndex >= 0) {
            const newTodo = updateTodo(todos[newIndex], { isCompleted: true })
            setMode(Mode.View);
            setIndex(newIndex);
            saveTodos(Array.from(todos).map((t) => (t.id === id) ? newTodo : t));
        }
    };

    const handleAdd = (todo: Todo) => {
        console.log("handleAdd Old todos " + JSON.stringify(todos))
        // add todo to the state
        const newTodos = [todo, ...todos];
        setMode(Mode.View);
        setIndex(0);
        saveTodos([todo, ...todos]);
    };

    const handleUpdate = (todo: Todo) => {
        console.log("handleUpdate Old todos " + JSON.stringify(todos))
        // add todo to the state
        setMode(Mode.View);
        const newIndex = todos.findIndex((t) => t.id === todo.id);
        setIndex(newIndex);
        saveTodos(Array.from(todos).map((t) => (t.id === todo.id) ? todo : t));
    };

    const handleCancel = () => {
        console.log("handleCancel " + JSON.stringify(editTodo));

        setMode(Mode.View);
    };

    function moveSelected(delta: number) {
        console.log("moveSeleted " + index + " " + visibleTodos.length + " " + delta)
        if (index >= 0 && index < visibleTodos.length) {
            const newIndex = index + delta
            if (newIndex >= 0 && newIndex < visibleTodos.length) {
                setIndex(newIndex);
            }
        } else if (mode === Mode.View) {
            setIndex(0);
        }
    };

    function reorderSelected(delta: number) {
        if (index >= 0 && index < visibleTodos.length) {
            const newIndex = index + delta
            if (newIndex >= 0 && newIndex < visibleTodos.length) {
                const t1 = visibleTodos[index];
                const t2 = visibleTodos[newIndex];

                saveTodos(
                    Array.from(todos).map((t) => {
                        if (t.id === t1.id) return t2;
                        else if (t.id === t2.id) return t1;
                        else return t;
                    })
                );
                setIndex(newIndex);
            }
        }
    };

    const toggleSelectedTag = (tag: string) => {
        const newSelectedTags = new Set(selectedTags.keys());
        if (newSelectedTags.has(tag)) {
            newSelectedTags.delete(tag);
        } else {
            newSelectedTags.add(tag);
        }

        saveSelectedTags(newSelectedTags);
    }

    const downloadData = () => {
        // file object
        const file = new Blob([JSON.stringify({data: todos}, null, 2)], {type: 'text/plain'});
        // anchor link
        const element = document.createElement("a");
        element.href = URL.createObjectURL(file);
        element.download = "wabba-tabba-doo-" + Date.now() + ".json";
        // simulate link click
        document.body.appendChild(element);
        // Required for this to work in FireFox
        element.click();
    }

    const handleKeyboardEdit = (keyboardEvent: KeyboardEvent, hotkeysEvent: HotkeysEvent) => {
        keyboardEvent.preventDefault();
        keyboardEvent.stopPropagation();

        if (mode === Mode.View && index >= 0 && index <= visibleTodos.length) {
            setMode(Mode.Edit);
        }
    }

    const handleKeyboardDelete = (keyboardEvent: KeyboardEvent, hotkeysEvent: HotkeysEvent) => {
        keyboardEvent.preventDefault();
        keyboardEvent.stopPropagation();

        if (editTodo) {
            handleDelete(editTodo.id);
        }
    }

    useHotkeys('down', () => moveSelected(1));
    useHotkeys('up', () => moveSelected(-1));
    useHotkeys('shift+down', () => reorderSelected(1));
    useHotkeys('shift+up', () => reorderSelected(-1));
    useHotkeys('e', handleKeyboardEdit);
    useHotkeys('delete', handleKeyboardDelete);

    const queryOptions = { active: true, lastFocusedWindow: true };
    // `tab` will either be a `tabs.Tab` instance or `undefined`.

    React.useEffect(() => {
        const retrieveState = async () => {
            const data = await chrome.storage.local.get(["tasks", "selectedTags"]);
            console.log("Restoring " + JSON.stringify(data));
            
            const newTodos = listOfTodo(data.tasks);
            if (newTodos) {
                setTodos(newTodos);
            }

            if (data.selectedTags && Array.isArray(data.selectedTags)) {
                setSelectedTags(new Set(data.selectedTags));
            }

            const [tab] = await chrome.tabs.query(queryOptions);
            setTab(tab ? tab : null);
            if (tab) {
                console.log("Looking up tab " + tab.url + " in " + newTodos.map((t) => t.url).join(', '))
                const newIndex = newTodos.findIndex((t) => t.url === tab.url)
                if (newIndex >= 0) {
                    setIndex(newIndex);
                    setMode(Mode.Edit);
                } else {
                    setIndex(-1);
                    setMode(Mode.Add);
                }
            }
        }

        retrieveState().catch(console.error);
    }, []);

    function renderEdit() {
        if (mode === Mode.Add) {
            return <EditTodo key={editTodo.id} todo={editTodo} onSave={handleAdd} onCancel={handleCancel} mode="Add"/>;
        } else {
            return null;
        }
    }

    const menuItems = <>
        { 
          tags.map(([tag, count]) => {
            return <MenuItem selected={selectedTags.has(tag)} onClick={() => toggleSelectedTag(tag)}><ListItemIcon><LocalOfferOutlinedIcon fontSize="small" /></ListItemIcon>{tag} ({count})</MenuItem>            
          })
        }
        <Divider />
        <MenuItem onClick={downloadData}><ListItemIcon><FileDownload fontSize="small" /></ListItemIcon>Export data</MenuItem>
        <MenuItem onClick={() => alert("Not implemented yet!!")}><ListItemIcon><FileUpload fontSize="small" /></ListItemIcon>Import data</MenuItem>
    </>;

    return (
        <div>
            <SearchAppBar searchText={search} onSearchChange={setSearch} menuItems={menuItems} />
            <List sx={{ width: '100%', bgcolor: 'background.paper' }}>
                { renderEdit() }
                {visibleTodos.map((t) => {
                    if (mode === Mode.Edit && editTodo.id === t.id) {
                        return (<EditTodo key={editTodo.id} todo={editTodo} onSave={handleUpdate} onCancel={handleCancel} mode="Update" />);
                    } else {
                        return (<TodoListItem todo={t} onDelete={handleDelete} onSelect={handleSelect} onEdit={handleSelect} onComplete={handleComplete} selected={editTodo.id === t.id}/>);
                    }
                })}
            </List>
        </div>
    );
}