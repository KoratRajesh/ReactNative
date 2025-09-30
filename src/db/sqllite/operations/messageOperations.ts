import * as SQLite from 'expo-sqlite';
import { MessageSQLite } from '../models/Message';
import { ChatMessageMediaSQLite } from '../models/ChatMessageMedia';
import { DBMessage } from '@types';

// Create a new message
export const createMessage = async (
  db: SQLite.SQLiteDatabase,
  message: DBMessage
): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT INTO messages (messageId, chatroomId, chatMessage, status, createdAt, updatedAt, type)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        message.messageId,
        message.chatroomId,
        message.chatMessage,
        message.status,
        message.createdAt,
        message.updatedAt,
        message.type,
      ]
    );
  } catch (error) {
    console.error('Error creating message:', error);
    throw error;
  }
};

// Get message by ID
export const getMessageById = async (
  db: SQLite.SQLiteDatabase,
  messageId: string
): Promise<MessageSQLite | null> => {
  try {
    const result = await db.getFirstAsync<MessageSQLite>(
      'SELECT * FROM messages WHERE messageId = ?',
      [messageId]
    );
    return result || null;
  } catch (error) {
    console.error('Error getting message by ID:', error);
    throw error;
  }
};

// Get all messages for a chatroom
export const getMessagesByChatroomId = async (
  db: SQLite.SQLiteDatabase,
  chatroomId: string
): Promise<MessageSQLite[]> => {
  try {
    const result = await db.getAllAsync<MessageSQLite>(
      'SELECT * FROM messages WHERE chatroomId = ? ORDER BY createdAt DESC',
      [chatroomId]
    );
    return result;
  } catch (error) {
    console.error('Error getting messages by chatroom ID:', error);
    throw error;
  }
};

// Get messages with pagination
export const getMessagesByChatroomIdPaginated = async (
  db: SQLite.SQLiteDatabase,
  chatroomId: string,
  limit: number = 50,
  offset: number = 0
): Promise<MessageSQLite[]> => {
  try {
    const result = await db.getAllAsync<MessageSQLite>(
      'SELECT * FROM messages WHERE chatroomId = ? ORDER BY createdAt DESC LIMIT ? OFFSET ?',
      [chatroomId, limit, offset]
    );
    return result;
  } catch (error) {
    console.error('Error getting paginated messages:', error);
    throw error;
  }
};

// Update message
export const updateMessage = async (
  db: SQLite.SQLiteDatabase,
  messageId: string,
  updates: Partial<DBMessage>
): Promise<void> => {
  try {
    const setClause = Object.keys(updates)
      .filter((key) => key !== 'messageId')
      .map((key) => `${key} = ?`)
      .join(', ');

    const values = Object.values(updates).filter(
      (_, index) => Object.keys(updates)[index] !== 'messageId'
    );
    values.push(messageId);

    await db.runAsync(
      `UPDATE messages SET ${setClause} WHERE messageId = ?`,
      values
    );
  } catch (error) {
    console.error('Error updating message:', error);
    throw error;
  }
};

// Delete message
export const deleteMessage = async (
  db: SQLite.SQLiteDatabase,
  messageId: string
): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM messages WHERE messageId = ?', [messageId]);
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};

// Delete all messages for a chatroom
export const deleteMessagesByChatroomId = async (
  db: SQLite.SQLiteDatabase,
  chatroomId: string
): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM messages WHERE chatroomId = ?', [
      chatroomId,
    ]);
  } catch (error) {
    console.error('Error deleting messages by chatroom ID:', error);
    throw error;
  }
};

// Get message count for a chatroom
export const getMessageCountByChatroomId = async (
  db: SQLite.SQLiteDatabase,
  chatroomId: string
): Promise<number> => {
  try {
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM messages WHERE chatroomId = ?',
      [chatroomId]
    );
    return result?.count || 0;
  } catch (error) {
    console.error('Error getting message count:', error);
    throw error;
  }
};

// Get latest message for a chatroom
export const getLatestMessageByChatroomId = async (
  db: SQLite.SQLiteDatabase,
  chatroomId: string
): Promise<MessageSQLite | null> => {
  try {
    const result = await db.getFirstAsync<MessageSQLite>(
      'SELECT * FROM messages WHERE chatroomId = ? ORDER BY createdAt DESC LIMIT 1',
      [chatroomId]
    );
    return result || null;
  } catch (error) {
    console.error('Error getting latest message:', error);
    throw error;
  }
};

// Search messages by content
export const searchMessages = async (
  db: SQLite.SQLiteDatabase,
  chatroomId: string,
  searchTerm: string
): Promise<MessageSQLite[]> => {
  try {
    const result = await db.getAllAsync<MessageSQLite>(
      'SELECT * FROM messages WHERE chatroomId = ? AND chatMessage LIKE ? ORDER BY createdAt DESC',
      [chatroomId, `%${searchTerm}%`]
    );
    return result;
  } catch (error) {
    console.error('Error searching messages:', error);
    throw error;
  }
};

// Add multiple messages (for bulk operations)
export const addMessagesToSQLite = async (
  db: SQLite.SQLiteDatabase,
  messages: DBMessage[]
): Promise<void> => {
  try {
    await db.withTransactionAsync(async () => {
      // Prepare the bulk insert statement
      const placeholders = messages
        .map(() => '(?, ?, ?, ?, ?, ?, ?)')
        .join(', ');
      const values = messages.flatMap((message) => [
        message.messageId,
        message.chatroomId,
        message.chatMessage,
        message.status,
        message.createdAt,
        message.updatedAt,
        message.type,
      ]);

      await db.runAsync(
        `INSERT OR REPLACE INTO messages (messageId, chatroomId, chatMessage, status, createdAt, updatedAt, type)
         VALUES ${placeholders}`,
        values
      );
    });
  } catch (error) {
    console.error('Error adding multiple messages:', error);
    throw error;
  }
};
export const addMessageToSQLite = async (
  db: SQLite.SQLiteDatabase,
  message: DBMessage
): Promise<void> => {
  try {
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT OR REPLACE INTO messages (messageId, chatroomId, chatMessage, status, createdAt, updatedAt, type)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          message.messageId,
          message.chatroomId,
          message.chatMessage,
          message.status,
          message.createdAt,
          message.updatedAt,
          message.type,
        ]
      );
    });
  } catch (error) {
    console.error('Error adding message:', error);
    throw error;
  }
};

// Delete multiple messages
export const deleteMessagesFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  messageIds: string[]
): Promise<void> => {
  try {
    await db.withTransactionAsync(async () => {
      for (const messageId of messageIds) {
        await db.runAsync('DELETE FROM messages WHERE messageId = ?', [
          messageId,
        ]);
      }
    });
  } catch (error) {
    console.error('Error deleting multiple messages:', error);
    throw error;
  }
};
export const deleteMessageFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  messageId: string
): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM messages WHERE messageId = ?', [messageId]);
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};
// Add or update a single message (equivalent to addOrUpdateMessageToRealm)
export const addOrUpdateMessageToSQLite = async (
  db: SQLite.SQLiteDatabase,
  message: DBMessage
): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT OR REPLACE INTO messages (messageId, chatroomId, chatMessage, status, createdAt, updatedAt, type)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        message.messageId,
        message.chatroomId,
        message.chatMessage,
        message.status,
        message.createdAt,
        message.updatedAt,
        message.type,
      ]
    );
  } catch (error) {
    console.error('Error adding or updating message:', error);
    throw error;
  }
};

// Chat Message Media Operations

// Save image size to database (INSERT only, not update)
export const saveChatMessageMedia = async (
  db: SQLite.SQLiteDatabase,
  messageId: string,
  width: number,
  height: number
): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT INTO chat_message_media (messageId, width, height)
       VALUES (?, ?, ?)`,
      [messageId, width, height]
    );
  } catch (error) {
    console.error('Error saving chat message media:', error);
    throw error;
  }
};

// Get chat message media by messageId
export const getChatMessageMedia = async (
  db: SQLite.SQLiteDatabase,
  messageId: string
): Promise<ChatMessageMediaSQLite | null> => {
  try {
    const result = await db.getFirstAsync<ChatMessageMediaSQLite>(
      'SELECT * FROM chat_message_media WHERE messageId = ?',
      [messageId]
    );
    return result || null;
  } catch (error) {
    console.error('Error getting chat message media:', error);
    throw error;
  }
};

// Add or update chat message media
export const addOrUpdateChatMessageMedia = async (
  db: SQLite.SQLiteDatabase,
  messageId: string,
  width: number,
  height: number
): Promise<void> => {
  try {
    await db.runAsync(
      `INSERT OR REPLACE INTO chat_message_media (messageId, width, height)
       VALUES (?, ?, ?)`,
      [messageId, width, height]
    );
  } catch (error) {
    console.error('Error adding or updating chat message media:', error);
    throw error;
  }
};

// Delete chat message media
export const deleteChatMessageMedia = async (
  db: SQLite.SQLiteDatabase,
  messageId: string
): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM chat_message_media WHERE messageId = ?', [
      messageId,
    ]);
  } catch (error) {
    console.error('Error deleting chat message media:', error);
    throw error;
  }
};
