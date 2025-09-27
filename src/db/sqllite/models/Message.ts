export interface MessageSQLite {
  chatroomId: string;
  chatMessage: string;
  messageId: string;
  status: string;
  createdAt: number;
  updatedAt: number;
  type: string;
}

export const MESSAGE_TABLE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS messages (
    messageId TEXT PRIMARY KEY,
    chatroomId TEXT NOT NULL,
    chatMessage TEXT NOT NULL,
    status TEXT NOT NULL,
    createdAt REAL NOT NULL,
    updatedAt REAL NOT NULL,
    type TEXT NOT NULL
  );
`;

export const MESSAGE_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_messages_chatroomId ON messages(chatroomId);',
  'CREATE INDEX IF NOT EXISTS idx_messages_createdAt ON messages(createdAt);',
  'CREATE INDEX IF NOT EXISTS idx_messages_status ON messages(status);',
];
