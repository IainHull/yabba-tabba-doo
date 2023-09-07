import React, { useState } from "react";
import { Box, Chip, FormControl, Input, InputAdornment, InputLabel } from "@mui/material";

type TagEditProps = {
  id: string,
  label: string,
  value: string[],
  onChange: (tags: string[]) => void
};

export default function TagEdit({ id, label, value, onChange }: TagEditProps) {
  const [tags, setTags] = useState<string[]>(Array.from(value));
  const [text, setText] = useState<string>("");

  const handleBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    const value = event.target.value;

    const addTags = value.split(" ").filter(s => s !== "");
    const newTags = Array.from(tags);
    addTags.forEach(s => {
      if (!newTags.includes(s)) newTags.push(s);
    });

    if (addTags.length > 0) {
      onChange(newTags);
    }

    setTags(newTags);
    setText("");
  }

  const handleInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;

    const addTags = value.split(" ").slice(0, -1).filter(s => s !== "");
    const newValue = value.split(" ").slice(-1)[0];
    const newTags = Array.from(tags);
    addTags.forEach(s => {
      if (!newTags.includes(s)) newTags.push(s);
    });

    if (addTags.length > 0) {
      onChange(newTags);
    }

    setTags(newTags);
    setText(newValue);
  };

  const handleDelete = (index: number) => {
    const newTags = Array.from(tags);
    newTags.splice(index, 1);
    onChange(newTags);
    setTags(newTags);
  };

  function inputAdornment(tags: String[]) {
    if (tags.length >= 0) {
      return <InputAdornment position="start">
        {tags.map((tag, i) => {
            return (<Chip label={tag} onDelete={() => handleDelete(i)} />);
        })}
      </InputAdornment>;
    } else {
      return undefined;
    }
  }

  return (<FormControl variant="standard" fullWidth={true}>
    <InputLabel htmlFor="text">{label}</InputLabel>
    <Input id="text" value={text} onChange={handleInput} sx={{ flexGrow: 1 }} onBlur={handleBlur}
      startAdornment={inputAdornment(tags)}
    />
  </FormControl>);

  //   return (<FormControl variant="standard" fullWidth={true}>
  //             <InputLabel htmlFor="text" disableAnimation={true}>{label}</InputLabel>
  //             <Box sx={{ width: 1, display: "flex" }}>
  //             {
  //               tags.map((tag, i) => {
  //                 return (<Chip label={tag} onDelete={() => handleDelete(i)} />);
  //               })
  //             }
  //             <Input id="text" value={text} onChange={handleInput} sx={{ flexGrow: 1 }}/>
  //             </Box>
  //       </FormControl>);
}