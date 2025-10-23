export interface ChatMessageMediaSQLite {
  messageId: string;
  width: number;
  height: number;
}

export const CHAT_MESSAGE_MEDIA_TABLE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS chat_message_media (
    messageId TEXT PRIMARY KEY,
    width REAL NOT NULL,
    height REAL NOT NULL
  );
`;

export const CHAT_MESSAGE_MEDIA_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_chat_message_media_messageId ON chat_message_media(messageId);',
];
