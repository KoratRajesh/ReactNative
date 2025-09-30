import * as SQLite from 'expo-sqlite';
import { DBChatroom } from '@types';

export const addChatroomToSQLite = async (
  db: SQLite.SQLiteDatabase,
  chatroom: DBChatroom
): Promise<void> => {
  try {
    const values = [
      chatroom.chatroomId,
      chatroom.chatroom,
      chatroom.lastMessageTime || null,
      chatroom.type,
      chatroom.isArchived ? 1 : 0,
      chatroom.lastMessageDetails || null,
      chatroom.isDeleted ? 1 : 0,
      chatroom.isEmpty !== undefined ? (chatroom.isEmpty ? 1 : 0) : null,
    ];

    await db.runAsync(
      `INSERT OR REPLACE INTO chatrooms (chatroomId, chatroom, lastMessageTime, type, isArchived, lastMessageDetails, isDeleted, isEmpty)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      values
    );
  } catch (error) {
    console.error('Error adding chatroom:', error);
    throw error;
  }
};

export const addChatroomsToSQLite = async (
  db: SQLite.SQLiteDatabase,
  chatrooms: DBChatroom[]
): Promise<void> => {
  try {
    // Handle empty array
    if (!chatrooms || chatrooms.length === 0) {
      return;
    }

    for (const chatroom of chatrooms) {
      try {
        const values = [
          chatroom.chatroomId,
          chatroom.chatroom,
          chatroom.lastMessageTime || null,
          chatroom.type,
          chatroom.isArchived ? 1 : 0,
          chatroom.lastMessageDetails || null,
          chatroom.isDeleted ? 1 : 0,
          chatroom.isEmpty !== undefined ? (chatroom.isEmpty ? 1 : 0) : null,
        ];

        await db.runAsync(
          `INSERT OR REPLACE INTO chatrooms (chatroomId, chatroom, lastMessageTime, type, isArchived, lastMessageDetails, isDeleted, isEmpty)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          values
        );
      } catch (singleError) {
        console.error(
          `Error adding chatroom ${chatroom.chatroomId}:`,
          singleError
        );
        // Continue with other chatrooms instead of failing completely
      }
    }
  } catch (error) {
    console.error('Error adding multiple chatrooms:', error);
    throw error;
  }
};

export const deleteChatroomFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  chatroomId: string
): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM chatrooms WHERE chatroomId = ?', [
      chatroomId,
    ]);
  } catch (error) {
    console.error('Error deleting chatroom:', error);
    throw error;
  }
};

export const getMatchesChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBChatroom[]> => {
  try {
    const result = await db.getAllAsync<DBChatroom>(
      'SELECT * FROM chatrooms WHERE type IN (?, ?, ?, ?) AND isArchived = 0 AND isDeleted = 0 ORDER BY lastMessageTime DESC',
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'REWARDS']
    );
    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: row.isArchived === true,
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: row.isDeleted === true,
      isEmpty: row.isEmpty === true,
    }));
  } catch (error) {
    console.error('Error getting matches chatrooms from SQLite:', error);
    throw error;
  }
};

// Get MATCH type chatrooms specifically for MatchesTab
export const getMatchChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBChatroom[]> => {
  try {
    const result = await db.getAllAsync<DBChatroom>(
      'SELECT * FROM chatrooms WHERE type = ? AND isArchived = 0 AND isDeleted = 0 ORDER BY lastMessageTime DESC',
      ['MATCH']
    );
    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: row.isArchived === true,
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: row.isDeleted === true,
      isEmpty: row.isEmpty === true,
    }));
  } catch (error) {
    console.error('Error getting match chatrooms from SQLite:', error);
    throw error;
  }
};

// Get empty new matches chatrooms for NewMatchesSection
export const getEmptyNewMatchesChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBChatroom[]> => {
  try {
    const result = await db.getAllAsync<DBChatroom>(
      'SELECT * FROM chatrooms WHERE type IN (?, ?, ?, ?) AND isEmpty = 1 AND isArchived = 0 AND isDeleted = 0 ORDER BY lastMessageTime DESC',
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'REWARDS']
    );
    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: row.isArchived === true,
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: row.isDeleted === true,
      isEmpty: row.isEmpty === true,
    }));
  } catch (error) {
    console.error(
      'Error getting empty new matches chatrooms from SQLite:',
      error
    );
    throw error;
  }
};

// Get non-empty conversations chatrooms for ConversationsSection
export const getNonEmptyConversationsChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBChatroom[]> => {
  try {
    const result = await db.getAllAsync<DBChatroom>(
      'SELECT * FROM chatrooms WHERE type IN (?, ?, ?, ?) AND isEmpty = 0 AND isArchived = 0 AND isDeleted = 0 ORDER BY lastMessageTime DESC',
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'REWARDS']
    );
    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: row.isArchived === true,
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: row.isDeleted === true,
      isEmpty: row.isEmpty === true,
    }));
  } catch (error) {
    console.error(
      'Error getting non-empty conversations chatrooms from SQLite:',
      error
    );
    throw error;
  }
};

// Get all chatrooms from SQLite
export const getAllChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBChatroom[]> => {
  try {
    const result = await db.getAllAsync<DBChatroom>(
      'SELECT * FROM chatrooms ORDER BY lastMessageTime DESC'
    );

    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: row.isArchived === true,
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: row.isDeleted === true,
      isEmpty: row.isEmpty === true,
    }));
  } catch (error) {
    console.error('Error getting all chatrooms from SQLite:', error);
    throw error;
  }
};

// Get friend chatrooms from SQLite (equivalent to Realm filtered query)
export const getFriendChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBChatroom[]> => {
  try {
    const result = await db.getAllAsync<DBChatroom>(
      `SELECT * FROM chatrooms 
       WHERE type = ? AND isArchived = 0 AND isDeleted = 0 
       ORDER BY lastMessageTime DESC`,
      ['FRIEND']
    );

    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: row.isArchived === true,
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: row.isDeleted === true,
      isEmpty: row.isEmpty === true,
    }));
  } catch (error) {
    console.error('Error getting friend chatrooms from SQLite:', error);
    throw error;
  }
};

export const getArchivedChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBChatroom[]> => {
  try {
    const result = await db.getAllAsync<DBChatroom>(
      `SELECT * FROM chatrooms
       WHERE type IN (?, ?, ?, ?, ?) AND isArchived = 1 AND isDeleted = 0
       ORDER BY lastMessageTime DESC`,
      ['OUTREACH', 'EXTERNAL', 'MATCH', 'FRIEND', 'REWARDS']
    );

    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: row.isArchived === true,
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: row.isDeleted === true,
      isEmpty: row.isEmpty === true,
    }));
  } catch (error) {
    console.error('Error getting archived chatrooms from SQLite:', error);
    throw error;
  }
};

export const getChatroomsWithListener = async (
  db: SQLite.SQLiteDatabase,
  types: string[],
  isArchived: boolean = false
): Promise<{
  chatrooms: DBChatroom[];
}> => {
  const typeParams = types.map(() => '?').join(', ');
  const query = `SELECT * FROM chatrooms WHERE type IN (${typeParams}) AND isArchived = ? AND isDeleted = 0 ORDER BY lastMessageTime DESC`;
  const params = [...types, isArchived ? 1 : 0];

  const getChatrooms = async (): Promise<DBChatroom[]> => {
    try {
      const result = await db.getAllAsync<DBChatroom>(query, params);
      return result.map((row) => ({
        chatroomId: row.chatroomId,
        chatroom: row.chatroom,
        lastMessageTime: row.lastMessageTime,
        type: row.type,
        isArchived: row.isArchived === true,
        lastMessageDetails: row.lastMessageDetails,
        isDeleted: row.isDeleted === true,
        isEmpty: row.isEmpty === true,
      }));
    } catch (error) {
      console.error('Error getting chatrooms from SQLite:', error);
      throw error;
    }
  };

  const initialChatrooms = await getChatrooms();
  return {
    chatrooms: initialChatrooms,
  };
};
export const getOutreachChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBChatroom[]> => {
  try {
    const result = await db.getAllAsync<DBChatroom>(
      'SELECT * FROM chatrooms WHERE type = ? AND isArchived = 1 AND isDeleted = 1',
      ['OUTREACH']
    );
    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: row.isArchived === true,
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: row.isDeleted === true,
      isEmpty: row.isEmpty === true,
    }));
  } catch (error) {
    console.error('Error getting outreach chatrooms from SQLite:', error);
    throw error;
  }
};

// Get MATCH and FRIEND chatrooms for MemeShareSheet and similar components
export const getMatchAndFriendChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBChatroom[]> => {
  try {
    const result = await db.getAllAsync<DBChatroom>(
      'SELECT * FROM chatrooms WHERE type IN (?, ?) AND isArchived = 0 AND isDeleted = 0 ORDER BY lastMessageTime DESC',
      ['MATCH', 'FRIEND']
    );
    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: row.isArchived === true,
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: row.isDeleted === true,
      isEmpty: row.isEmpty === true,
    }));
  } catch (error) {
    console.error(
      'Error getting match and friend chatrooms from SQLite:',
      error
    );
    throw error;
  }
};
