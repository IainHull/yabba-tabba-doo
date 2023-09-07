export type Todo = {
  discriminator: 'yabba-tabba-doo-Todo';
  id: number;
  url: string;
  title: string;
  favIconUrl: string;
  description: string;
  tags: string[];
  isCompleted: boolean;
};

export function instanceOfTodo(object: any): object is Todo {
  return object.discriminator === 'yabba-tabba-doo-Todo';
}

export function listOfTodo(object: any): Todo[] {
  if (Array.isArray(object)) {
    return object.filter(instanceOfTodo)
      .map((todo) => createTodo(todo)) // add missing fields */
      .map((todo) => Array.isArray(todo.tags) ? todo : updateTodo(todo, { tags: []}))
      ;
  } else {
    return [];
  }
}

export function createTodo({ id = Date.now(), url = "", title = "", favIconUrl = "", description = "", tags = [], isCompleted = false }: { id?: number; url?: string; title?: string; favIconUrl?: string; description?: string; tags?: string[], isCompleted?: boolean }): Todo {
  return {
    discriminator: 'yabba-tabba-doo-Todo',
    id: id,
    url: url,
    title: title,
    favIconUrl: favIconUrl,
    description: description,
    tags: tags,
    isCompleted: isCompleted,
  };
}


export function updateTodo(todo: Todo, updates: Object): Todo {
  return {
    ...todo,
    ...updates
  };
}
