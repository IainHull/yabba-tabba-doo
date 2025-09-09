import React, { useState } from "react";
import { Todo } from "./Todo";
import { Avatar, Chip, IconButton, ListItem, ListItemAvatar, ListItemButton, ListItemText, Stack, Tooltip } from "@mui/material";
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';

type TodoListItemProps = {
  todo: Todo,
  selected: boolean,
  onDelete: (id: number) => void
  onSelect: (id: number) => void
  onEdit: (id: number) => void
  onComplete: (id: number) => void
}

export default function TodoListItem(props: TodoListItemProps) {
  const [showMenu, setShowMenu] = useState(false);

  function displayMenu() {
    if (showMenu) {
      return (<Stack direction="row" spacing={1}>
        <Tooltip title="Edit">
          <IconButton edge="end" aria-label="edit" onClick={() => props.onEdit(props.todo.id)}>
            < EditOutlinedIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Complete">
          <IconButton edge="end" aria-label="complete" onClick={() => props.onComplete(props.todo.id)}>
            <TaskAltOutlinedIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete">
          <IconButton edge="end" aria-label="delete" onClick={() => props.onDelete(props.todo.id)}>
            <DeleteOutlineIcon />
          </IconButton>
        </Tooltip>
      </Stack>);
    } else {
      return (<></>);
    }
  }

  return <ListItem key={props.todo.id} onMouseEnter={() => setShowMenu(true)} onMouseLeave={() => setShowMenu(false)}
    secondaryAction={displayMenu()}
    disablePadding
    onClick={() => props.onSelect(props.todo.id)}
  >
    <ListItemButton selected={props.selected}>
      <ListItemAvatar>
        <Avatar
          alt={props.todo.title}
          src={props.todo.favIconUrl || "https://github.githubassets.com/favicons/favicon.png"}
        />
      </ListItemAvatar>
      <ListItemText primary={
        <a href={props.todo.url} target='_blank' rel="noreferrer">{props.todo.title}</a>
      } secondary={
        <span>
          { props.todo.description ? <span style={{marginRight: '1em'}}>{props.todo.description}</span> : <span/> }
          { props.todo.tags.map((t) => {
            return <Chip label={t} size="small" />
          })}
        </span>
      } />
    </ListItemButton>
  </ListItem>;
}