import React from "react";
import { Todo } from "./Todo";
import { Avatar, IconButton, ListItem, ListItemAvatar, ListItemButton, ListItemText, Stack, TextField } from "@mui/material";
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

type TodoListItemProps = {
  todo: Todo,
  onDelete: (id: number) => void
  onClick: (id: number) => void
}

export default function TodoListItem(props: TodoListItemProps) {
  return <ListItem key={props.todo.id} secondaryAction={
    <IconButton edge="end" aria-label="comments" onClick={() => props.onDelete(props.todo.id)}>
      <DeleteOutlineIcon />
    </IconButton>
  }
    disablePadding
    onClick={() => props.onClick(props.todo.id)}
  >
    <ListItemButton>
      <ListItemAvatar>
        <Avatar
          alt={props.todo.title}
          src={props.todo.favIconUrl || "https://github.githubassets.com/favicons/favicon.png"}
        />
      </ListItemAvatar>
      <ListItemText primary={
        <a href={props.todo.url} target='_blank' rel="noreferrer">{props.todo.title}</a>
      } secondary={props.todo.description} />
    </ListItemButton>
  </ListItem>;
}