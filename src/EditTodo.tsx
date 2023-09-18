import React, { useEffect, useRef, useState } from "react";
import { Todo, updateTodo } from "./Todo";
import { Avatar, Button, ListItem, ListItemAvatar, ListItemButton, ListItemText, Stack, TextField } from "@mui/material";
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import { useHotkeys } from 'react-hotkeys-hook';
import TagEdit from "./TagEdit";

type EditTodoProps = {
  todo: Todo,
  onSave: (todo: Todo) => void,
  onCancel: (todo: Todo) => void,
  mode: 'Add' | 'Update'
}

export default function EditTodo({ todo, onSave, onCancel, mode = 'Add'}: EditTodoProps) {
  console.log("New Todo " + JSON.stringify(todo));

  const [url, setUrl] = useState<string>(todo.url);
  const [title, setTitle] = useState<string>(todo.title);
  const [description, setDescription] = useState<string>(todo.description);
  const [tags, setTags] = useState<string[]>(Array.from(todo.tags));

  const handleInput = (setter: React.Dispatch<React.SetStateAction<string>>) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setter(event.target.value);
  };

  type MinimumEvent = {
    preventDefault: () => void;
    stopPropagation:() => void
  }

  function handleFormRevert(event: MinimumEvent) {
    event.preventDefault();
    event.stopPropagation();

    onCancel(todo)
  }

  const handleFormSubmit = (event: MinimumEvent) => {
    event.preventDefault();
    event.stopPropagation();

    // check if the value is empty
    if (url.trim().length === 0 || title.trim().length === 0) {
      alert("Please enter a value!");
      return;
    }

    const newTodo: Todo = updateTodo(todo, { url: url, title: title, description: description, tags: tags });
    console.log("Saving " + JSON.stringify(newTodo))
    onSave(newTodo);
  };

  const scopeRef = useRef<HTMLFormElement>(null);

  const keyOptions = {
    enableOnFormTags: true,
    enableOnContentEditable: true
  }

  // https://github.com/JohannesKlauss/react-hotkeys-hook/issues/664
  const keyRefs = [
    useHotkeys<HTMLFormElement>('mod+enter', (event) => handleFormSubmit(event), keyOptions),
    useHotkeys<HTMLFormElement>('escape', (event) => handleFormRevert(event), keyOptions)
  ];

  useEffect(function() {
    keyRefs.forEach((ref) => ref.current = scopeRef.current);
  }, [scopeRef.current]);



  return <ListItem key={todo.id} disablePadding>
    <ListItemButton>
      <ListItemAvatar>
        <Avatar
          alt={title}
          src={todo.favIconUrl || "https://github.githubassets.com/favicons/favicon.png"}
        />
      </ListItemAvatar>
      <ListItemText primary={
        <form ref={scopeRef} tabIndex={-1} onSubmit={handleFormSubmit} style={{ width: "100%" }}>
          <Stack spacing={1} pl={1} pr={1}>
            <TextField
              required
              id="title"
              label="Title"
              value={title}
              variant="standard"
              onChange={handleInput(setTitle)}
            />
            <TextField
              required
              id="url"
              label="Url"
              value={url}
              variant="standard"
              onChange={handleInput(setUrl)}
            />
            <TextField
              autoFocus
              id="description"
              label="Description"
              value={description}
              multiline
              maxRows={4}
              variant="standard"
              onChange={handleInput(setDescription)}
            />
            <TagEdit id="tags" label="Tags" value={tags} onChange={setTags} />
            <Stack direction="row" spacing={1} alignSelf="flex-end">
              <Button variant="contained" endIcon={mode === 'Add' ? <AddCircleOutlineOutlinedIcon /> : <CheckCircleOutlinedIcon />} type="submit">{mode}</Button>
              <Button variant="contained" endIcon={<HighlightOffIcon/>} onClick={handleFormRevert}>Cancel</Button>
            </Stack>
          </Stack>
        </form>
      } />
    </ListItemButton>
  </ListItem>;
}