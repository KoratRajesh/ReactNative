export const CHATROOM_TABLE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS chatrooms (
    chatroomId TEXT PRIMARY KEY,
    chatroom TEXT NOT NULL,
    lastMessageTime REAL,
    type TEXT NOT NULL,
    isArchived INTEGER NOT NULL DEFAULT 0,
    lastMessageDetails TEXT,
    isDeleted INTEGER NOT NULL DEFAULT 0,
    isEmpty INTEGER
  );
`;

export const CHATROOM_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_chatrooms_type ON chatrooms(type);',
  'CREATE INDEX IF NOT EXISTS idx_chatrooms_isArchived ON chatrooms(isArchived);',
  'CREATE INDEX IF NOT EXISTS idx_chatrooms_isDeleted ON chatrooms(isDeleted);',
  'CREATE INDEX IF NOT EXISTS idx_chatrooms_lastMessageTime ON chatrooms(lastMessageTime);',
];
