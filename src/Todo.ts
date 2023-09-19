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

export type TodoCompanion = {
  instanceOf(obj: any): obj is Todo
  arrayOf(obj: any):  Todo[]
  create(props: Partial<Todo>): Todo
  update(todo: Todo, props: Partial<Todo>): Todo
}

// eslint-disable-next-line @typescript-eslint/no-redeclare -- intentionally naming companion and the type
export const Todo: TodoCompanion = {
  instanceOf: function (obj: any): obj is Todo {
    return obj.discriminator && obj.discriminator === 'yabba-tabba-doo-Todo'
  },

  arrayOf: function (object: any) {
    if (Array.isArray(object)) {
      return object.filter(this.instanceOf)
        .map((todo) => this.create(todo)) // add missing fields
        .map((todo) => Array.isArray(todo.tags) ? todo : this.update(todo, { tags: []})); // clear invalid tags
    } else {
      return [];
    }
  },

  create: function ({ id = Date.now(), url = "", title = "", favIconUrl = "", description = "", tags = [], isCompleted = false }: Partial<Todo>) {
    return Object.freeze({
      discriminator: 'yabba-tabba-doo-Todo',
      id: id,
      url: url,
      title: title,
      favIconUrl: favIconUrl,
      description: description,
      tags: tags,
      isCompleted: isCompleted,
    });
  },

  update: function (todo: Todo, props: Partial<Todo>) {
    return Object.freeze({
      ...todo,
      ...props
    });
  }
};
