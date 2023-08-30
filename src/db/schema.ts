import { appSchema, tableSchema } from '@nozbe/watermelondb';

const schema = appSchema({
  version: 2,
  tables: [
    tableSchema({
      name: 'chatrooms',
      columns: [
        { name: 'chatroom', type: 'string' },
        { name: 'last_message_time', type: 'number', isOptional: true },
        { name: 'chatroom_id', type: 'string' },
        { name: 'type', type: 'string' },
        { name: 'is_archived', type: 'boolean' },
        { name: 'last_message_details', type: 'string', isOptional: true },
        { name: 'is_deleted', type: 'boolean', isOptional: true },
      ],
    }),
    tableSchema({
      name: 'messages',
      columns: [
        { name: 'chat_message', type: 'string' },
        { name: 'chatroom_id', type: 'string' },
        { name: 'created_at', type: 'number' },
        { name: 'message_id', type: 'string' },
        { name: 'status', type: 'string' },
        { name: 'updated_at', type: 'number' },
        { name: 'type', type: 'string' },
      ],
    }),
  ],
});

export default schema;
