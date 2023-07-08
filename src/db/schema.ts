import { appSchema, tableSchema } from '@nozbe/watermelondb';

const schema = appSchema({
  version: 1,
  tables: [
    tableSchema({
      name: 'chatrooms',
      columns: [
        { name: 'chatroom', type: 'string' },
        { name: 'last_message_time', type: 'number', isOptional: true },
        { name: 'chatroom_id', type: 'string' },
        { name: 'type', type: 'string' },
        { name: 'is_archived', type: 'boolean' },
        { name: 'is_bff_match', type: 'boolean' },
      ],
    }),
    tableSchema({
      name: 'messages',
      columns: [
        { name: 'chat_message', type: 'string' },
        { name: 'chatroom_id', type: 'string' },
        { name: 'time', type: 'number' },
        { name: 'doc_id', type: 'string' },
        { name: 'status', type: 'string' },
        { name: 'date', type: 'number' },
      ],
    }),
  ],
});

export default schema;
