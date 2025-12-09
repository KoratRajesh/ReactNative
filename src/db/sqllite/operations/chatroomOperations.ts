import { DBChatroom } from '@types';
import * as SQLite from 'expo-sqlite';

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
    if (!chatrooms || chatrooms.length === 0) {
      return;
    }
    await db.withTransactionAsync(async () => {
      const BATCH_SIZE = 100;

      for (let i = 0; i < chatrooms.length; i += BATCH_SIZE) {
        const batch = chatrooms.slice(i, i + BATCH_SIZE);

        const placeholders = batch
          .map(() => '(?, ?, ?, ?, ?, ?, ?, ?)')
          .join(', ');
        const values = batch.flatMap((chatroom) => [
          chatroom.chatroomId,
          chatroom.chatroom,
          chatroom.lastMessageTime || null,
          chatroom.type,
          chatroom.isArchived ? 1 : 0,
          chatroom.lastMessageDetails || null,
          chatroom.isDeleted ? 1 : 0,
          chatroom.isEmpty !== undefined ? (chatroom.isEmpty ? 1 : 0) : null,
        ]);

        await db.runAsync(
          `INSERT OR REPLACE INTO chatrooms (chatroomId, chatroom, lastMessageTime, type, isArchived, lastMessageDetails, isDeleted, isEmpty)
           VALUES ${placeholders}`,
          values
        );
      }
    });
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

// Get filtered MATCH type chatrooms with all filtering logic in SQL
// Filters out: expired+dismissed+no message, filterId in userIds, invisible, deleted, closed
// Only includes: hasMessage OR msLeft > 0
export const getFilteredMatchChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  userId: number,
  filterId: number,
  msInTwoDays: number
): Promise<DBChatroom[]> => {
  try {
    const currentTime = Date.now();
    const result = await db.getAllAsync<DBChatroom>(
      `SELECT * FROM chatrooms 
       WHERE type = ? 
         AND isArchived = 0 
         AND isDeleted = 0
         -- Exclude expired + dismissed + no message
         AND NOT (
           (
             COALESCE(
               CAST(json_extract(chatroom, '$.expireAfter') AS INTEGER),
               CAST(json_extract(chatroom, '$.createdOn') AS INTEGER) + ?
             ) < ?
           )
           AND (lastMessageDetails IS NULL OR lastMessageDetails = '')
           AND (
             json_extract(chatroom, '$.dismissedUserIds') IS NOT NULL
             AND json_array_length(json_extract(chatroom, '$.dismissedUserIds')) > 0
             AND (
               SELECT COUNT(*) FROM json_each(json_extract(chatroom, '$.dismissedUserIds'))
               WHERE CAST(value AS INTEGER) = ?
             ) > 0
           )
         )
         -- Exclude filterId in userIds
         AND (
           json_extract(chatroom, '$.userIds') IS NULL
           OR json_array_length(json_extract(chatroom, '$.userIds')) = 0
           OR (
             SELECT COUNT(*) FROM json_each(json_extract(chatroom, '$.userIds'))
             WHERE CAST(value AS INTEGER) = ?
           ) = 0
         )
         -- Exclude invisible
         AND (
           json_extract(chatroom, '$.invisibleToUserIds') IS NULL
           OR json_array_length(json_extract(chatroom, '$.invisibleToUserIds')) = 0
         )
         -- Exclude deleted (from JSON)
         AND (
           json_extract(chatroom, '$.isDeleted') IS NULL
           OR json_extract(chatroom, '$.isDeleted') = 0
           OR json_extract(chatroom, '$.isDeleted') = 'false'
         )
         -- Exclude closed
         AND (
           json_extract(chatroom, '$.isClosed') IS NULL
           OR json_extract(chatroom, '$.isClosed') = 0
           OR json_extract(chatroom, '$.isClosed') = 'false'
         )
         -- Must have message OR msLeft > 0
         AND (
           (lastMessageDetails IS NOT NULL AND lastMessageDetails != '')
           OR (
             COALESCE(
               CAST(json_extract(chatroom, '$.expireAfter') AS INTEGER),
               CAST(json_extract(chatroom, '$.createdOn') AS INTEGER) + ?
             ) > ?
           )
         )
       ORDER BY lastMessageTime DESC`,
      [
        'MATCH',
        msInTwoDays,
        currentTime,
        userId,
        filterId,
        msInTwoDays,
        currentTime,
      ]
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
    console.error('Error getting filtered match chatrooms from SQLite:', error);
    throw error;
  }
};

// Get filtered empty new matches chatrooms with filtering logic in SQL
// Filters out: expired + dismissed
export const getFilteredEmptyNewMatchesChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  userId: number,
  msInTwoDays: number
): Promise<DBChatroom[]> => {
  try {
    const currentTime = Date.now();
    const result = await db.getAllAsync<DBChatroom>(
      `SELECT * FROM chatrooms 
       WHERE type IN (?, ?, ?, ?) 
         AND isEmpty = 1 
         AND isArchived = 0 
         AND isDeleted = 0
         -- Exclude expired + dismissed
         AND NOT (
           (
             COALESCE(
               CAST(json_extract(chatroom, '$.expireAfter') AS INTEGER),
               CAST(json_extract(chatroom, '$.createdOn') AS INTEGER) + ?
             ) < ?
           )
           AND (
             json_extract(chatroom, '$.dismissedUserIds') IS NOT NULL
             AND json_array_length(json_extract(chatroom, '$.dismissedUserIds')) > 0
             AND (
               SELECT COUNT(*) FROM json_each(json_extract(chatroom, '$.dismissedUserIds'))
               WHERE CAST(value AS INTEGER) = ?
             ) > 0
           )
         )
       ORDER BY lastMessageTime DESC`,
      [
        'OUTREACH',
        'EXTERNAL',
        'MATCH',
        'REWARDS',
        msInTwoDays,
        currentTime,
        userId,
      ]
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
      'Error getting filtered empty new matches chatrooms from SQLite:',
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
      `SELECT * FROM chatrooms
       WHERE type IN (?, ?, ?, ?)
         AND isEmpty = 0
         AND isArchived = 0
         AND isDeleted = 0
       ORDER BY
         CASE WHEN type = 'OUTREACH' THEN 0 ELSE 1 END,
         COALESCE(
           CAST(json_extract(chatroom, '$.lastMessageDetails.updatedAt') AS INTEGER),
           CAST(json_extract(chatroom, '$.createdOn') AS INTEGER)
         ) DESC
       LIMIT 20`,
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

// Get friend chatrooms from SQLite (equivalent to Realm filtered query)
export const getFriendChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  options?: {
    limit?: number;
    offset?: number;
    searchTerm?: string;
  }
): Promise<DBChatroom[]> => {
  try {
    const { limit, offset, searchTerm } = options ?? {};
    const searchFilter = searchTerm?.trim().toLowerCase() ?? '';

    let query = `SELECT * FROM chatrooms
       WHERE type = ? AND isArchived = 0 AND isDeleted = 0`;
    const params: (string | number)[] = ['FRIEND'];

    if (searchFilter.length > 0) {
      query += ' AND LOWER(chatroom) LIKE ?';
      params.push(`%${searchFilter}%`);
    }

    query += ` ORDER BY
         COALESCE(
           CAST(json_extract(chatroom, '$.lastMessageDetails.updatedAt') AS INTEGER),
           CAST(json_extract(chatroom, '$.createdOn') AS INTEGER)
         ) DESC`;

    if (typeof limit === 'number') {
      query += ' LIMIT ?';
      params.push(limit);
    }
    if (typeof offset === 'number') {
      query += ' OFFSET ?';
      params.push(offset);
    }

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
    console.error('Error getting friend chatrooms from SQLite:', error);
    throw error;
  }
};

// Get filtered archived chatrooms with filtering logic in SQL
// For MATCH type: excludes expired + dismissed + no last message
export const getFilteredArchivedChatroomsFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  userId: number,
  msInTwoDays: number
): Promise<DBChatroom[]> => {
  try {
    const currentTime = Date.now();
    const result = await db.getAllAsync<DBChatroom>(
      `SELECT * FROM chatrooms
       WHERE type IN (?, ?, ?, ?, ?) 
         AND isArchived = 1 
         AND isDeleted = 0
         -- For MATCH type: exclude expired + dismissed + no last message
         AND (
           type != ?
           OR NOT (
             (
               COALESCE(
                 CAST(json_extract(chatroom, '$.expireAfter') AS INTEGER),
                 CAST(json_extract(chatroom, '$.createdOn') AS INTEGER) + ?
               ) < ?
             )
             AND (lastMessageDetails IS NULL OR lastMessageDetails = '')
             AND (
               json_extract(chatroom, '$.dismissedUserIds') IS NOT NULL
               AND json_array_length(json_extract(chatroom, '$.dismissedUserIds')) > 0
               AND (
                 SELECT COUNT(*) FROM json_each(json_extract(chatroom, '$.dismissedUserIds'))
                 WHERE CAST(value AS INTEGER) = ?
               ) > 0
             )
           )
         )
       ORDER BY lastMessageTime DESC`,
      [
        'OUTREACH',
        'EXTERNAL',
        'MATCH',
        'FRIEND',
        'REWARDS',
        'MATCH',
        msInTwoDays,
        currentTime,
        userId,
      ]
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
      'Error getting filtered archived chatrooms from SQLite:',
      error
    );
    throw error;
  }
};

export const getChatroomsWithListener = async (
  db: SQLite.SQLiteDatabase,
  types: string[],
  isArchived: boolean = false,
  options?: {
    limit?: number;
    offset?: number;
  }
): Promise<{
  chatrooms: DBChatroom[];
}> => {
  const typeParams = types.map(() => '?').join(', ');
  let query = `SELECT * FROM chatrooms WHERE type IN (${typeParams}) AND isArchived = ? AND isDeleted = 0 ORDER BY lastMessageTime DESC`;
  const params: (string | number)[] = [...types, isArchived ? 1 : 0];

  if (typeof options?.limit === 'number') {
    query += ' LIMIT ?';
    params.push(options.limit);
  }
  if (typeof options?.offset === 'number') {
    query += ' OFFSET ?';
    params.push(options.offset);
  }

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
      'SELECT * FROM chatrooms WHERE type = ? AND isArchived = 0 AND isDeleted = 0',
      ['OUTREACH']
    );
    return result.map((row) => ({
      chatroomId: row.chatroomId,
      chatroom: row.chatroom,
      lastMessageTime: row.lastMessageTime,
      type: row.type,
      isArchived: Boolean(row.isArchived),
      lastMessageDetails: row.lastMessageDetails,
      isDeleted: Boolean(row.isDeleted),
      isEmpty: Boolean(row.isEmpty),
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

// Optimized function to calculate hasMatches and hasOutreach booleans directly in SQL
// without fetching all chatrooms
export const calculateMatchesBooleansFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  userId: number,
  msInTwoDays: number
): Promise<{ hasMatches: boolean; hasOutreach: boolean }> => {
  try {
    const currentTime = Date.now();

    // Check for hasOutreach - select 1 row if exists, LIMIT 1 stops at first match
    const outreachResult = await db.getFirstAsync<{ found: number }>(
      `SELECT 1 as found FROM chatrooms 
       WHERE type = ? AND isArchived = 0 AND isDeleted = 0 
       LIMIT 1`,
      ['OUTREACH']
    );
    const hasOutreach = outreachResult !== null;

    // Check for hasMatches - more complex logic
    // For MATCH type: return true if NOT (expired AND dismissed AND no last message)
    // For REWARDS or EXTERNAL: return true
    const matchesResult = await db.getFirstAsync<{ found: number }>(
      `SELECT 1 as found FROM chatrooms 
       WHERE type IN (?, ?, ?) 
         AND isArchived = 0 
         AND isDeleted = 0
         AND (
           -- REWARDS or EXTERNAL types always count
           type IN (?, ?)
           OR
           -- MATCH type: count if NOT (expired AND dismissed AND no last message)
           (
             type = ?
             AND NOT (
               -- Expired: expireAfter or (createdOn + MS_IN_TWO_DAYS) < currentTime
               (
                 COALESCE(
                   CAST(json_extract(chatroom, '$.expireAfter') AS INTEGER),
                   CAST(json_extract(chatroom, '$.createdOn') AS INTEGER) + ?
                 ) < ?
               )
               AND
               -- Dismissed: userId in dismissedUserIds array
               (
                 json_extract(chatroom, '$.dismissedUserIds') IS NOT NULL
                 AND json_array_length(json_extract(chatroom, '$.dismissedUserIds')) > 0
                 AND (
                   SELECT COUNT(*) FROM json_each(json_extract(chatroom, '$.dismissedUserIds'))
                   WHERE CAST(value AS INTEGER) = ?
                 ) > 0
               )
               AND
               -- No last message: lastMessageDetails is NULL or empty
               (lastMessageDetails IS NULL OR lastMessageDetails = '')
             )
           )
         )
       LIMIT 1`,
      [
        'MATCH',
        'REWARDS',
        'EXTERNAL',
        'REWARDS',
        'EXTERNAL',
        'MATCH',
        msInTwoDays,
        currentTime,
        userId,
      ]
    );
    const hasMatches = matchesResult !== null;

    return { hasMatches, hasOutreach };
  } catch (error) {
    console.error('Error calculating matches booleans from SQLite:', error);
    throw error;
  }
};

// Optimized function to calculate unread status for chatrooms directly in SQL
// Returns 3 boolean flags without fetching all chatrooms
export const getChatroomUnreadStatusFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  userId: number
): Promise<{
  isMatchUnread: boolean;
  isFriendUnread: boolean;
  isArchiveUnread: boolean;
}> => {
  try {
    // Check for unread messages in non-archived, non-friend chatrooms (MATCH type)
    // Logic: message exists AND (createdAt > lastReadTime AND senderId != userId) OR lastReadTime = 0
    // AND not deleted AND not closed AND not invisible AND not memeDrop
    const matchUnreadResult = await db.getFirstAsync<{ found: number }>(
      `SELECT 1 as found FROM chatrooms 
       WHERE isArchived = 0 
         AND isDeleted = 0
         AND type NOT IN (?)
         AND (
           json_extract(chatroom, '$.isDeleted') IS NULL
           OR json_extract(chatroom, '$.isDeleted') = 0
           OR json_extract(chatroom, '$.isDeleted') = 'false'
         )
         AND (
           json_extract(chatroom, '$.isClosed') IS NULL
           OR json_extract(chatroom, '$.isClosed') = 0
           OR json_extract(chatroom, '$.isClosed') = 'false'
         )
         AND (
           json_extract(chatroom, '$.invisibleToUserIds') IS NULL
           OR json_array_length(json_extract(chatroom, '$.invisibleToUserIds')) = 0
         )
         AND lastMessageDetails IS NOT NULL
         AND lastMessageDetails != ''
         AND (
           json_extract(lastMessageDetails, '$.type') IS NULL
           OR json_extract(lastMessageDetails, '$.type') != 'memeDrop'
         )
         AND (
           -- Find the user in userList and check if message is unread
           EXISTS (
             SELECT 1 FROM json_each(json_extract(chatroom, '$.userList'))
             WHERE CAST(json_extract(value, '$.userId') AS INTEGER) = ?
               AND (
                 -- lastReadTime = 0 (never read)
                 COALESCE(CAST(json_extract(value, '$.lastReadTime') AS INTEGER), 0) = 0
                 OR
                 -- message created after last read AND sender is not current user
                 (
                   CAST(json_extract(lastMessageDetails, '$.createdAt') AS INTEGER) > 
                   COALESCE(CAST(json_extract(value, '$.lastReadTime') AS INTEGER), 0)
                   AND CAST(json_extract(lastMessageDetails, '$.senderId') AS INTEGER) != ?
                 )
               )
           )
         )
       LIMIT 1`,
      ['FRIEND', userId, userId]
    );
    const isMatchUnread = matchUnreadResult !== null;

    // Check for unread messages in FRIEND type chatrooms
    const friendUnreadResult = await db.getFirstAsync<{ found: number }>(
      `SELECT 1 as found FROM chatrooms 
       WHERE isArchived = 0 
         AND isDeleted = 0
         AND type = ?
         AND (
           json_extract(chatroom, '$.isDeleted') IS NULL
           OR json_extract(chatroom, '$.isDeleted') = 0
           OR json_extract(chatroom, '$.isDeleted') = 'false'
         )
         AND (
           json_extract(chatroom, '$.isClosed') IS NULL
           OR json_extract(chatroom, '$.isClosed') = 0
           OR json_extract(chatroom, '$.isClosed') = 'false'
         )
         AND (
           json_extract(chatroom, '$.invisibleToUserIds') IS NULL
           OR json_array_length(json_extract(chatroom, '$.invisibleToUserIds')) = 0
         )
         AND lastMessageDetails IS NOT NULL
         AND lastMessageDetails != ''
         AND (
           json_extract(lastMessageDetails, '$.type') IS NULL
           OR json_extract(lastMessageDetails, '$.type') != 'memeDrop'
         )
         AND (
           EXISTS (
             SELECT 1 FROM json_each(json_extract(chatroom, '$.userList'))
             WHERE CAST(json_extract(value, '$.userId') AS INTEGER) = ?
               AND (
                 COALESCE(CAST(json_extract(value, '$.lastReadTime') AS INTEGER), 0) = 0
                 OR
                 (
                   CAST(json_extract(lastMessageDetails, '$.createdAt') AS INTEGER) > 
                   COALESCE(CAST(json_extract(value, '$.lastReadTime') AS INTEGER), 0)
                   AND CAST(json_extract(lastMessageDetails, '$.senderId') AS INTEGER) != ?
                 )
               )
           )
         )
       LIMIT 1`,
      ['FRIEND', userId, userId]
    );
    const isFriendUnread = friendUnreadResult !== null;

    // Check for unread messages in archived chatrooms
    const archiveUnreadResult = await db.getFirstAsync<{ found: number }>(
      `SELECT 1 as found FROM chatrooms 
       WHERE isArchived = 1 
         AND isDeleted = 0
         AND (
           json_extract(chatroom, '$.isDeleted') IS NULL
           OR json_extract(chatroom, '$.isDeleted') = 0
           OR json_extract(chatroom, '$.isDeleted') = 'false'
         )
         AND (
           json_extract(chatroom, '$.isClosed') IS NULL
           OR json_extract(chatroom, '$.isClosed') = 0
           OR json_extract(chatroom, '$.isClosed') = 'false'
         )
         AND (
           json_extract(chatroom, '$.invisibleToUserIds') IS NULL
           OR json_array_length(json_extract(chatroom, '$.invisibleToUserIds')) = 0
         )
         AND lastMessageDetails IS NOT NULL
         AND lastMessageDetails != ''
         AND (
           json_extract(lastMessageDetails, '$.type') IS NULL
           OR json_extract(lastMessageDetails, '$.type') != 'memeDrop'
         )
         AND (
           -- Check if current user is in archived list
           json_extract(chatroom, '$.archived') IS NOT NULL
           AND json_array_length(json_extract(chatroom, '$.archived')) > 0
           AND (
             SELECT COUNT(*) FROM json_each(json_extract(chatroom, '$.archived'))
             WHERE CAST(value AS INTEGER) = ?
           ) > 0
         )
         AND (
           EXISTS (
             SELECT 1 FROM json_each(json_extract(chatroom, '$.userList'))
             WHERE CAST(json_extract(value, '$.userId') AS INTEGER) = ?
               AND (
                 COALESCE(CAST(json_extract(value, '$.lastReadTime') AS INTEGER), 0) = 0
                 OR
                 (
                   CAST(json_extract(lastMessageDetails, '$.createdAt') AS INTEGER) > 
                   COALESCE(CAST(json_extract(value, '$.lastReadTime') AS INTEGER), 0)
                   AND CAST(json_extract(lastMessageDetails, '$.senderId') AS INTEGER) != ?
                 )
               )
           )
         )
       LIMIT 1`,
      [userId, userId, userId]
    );
    const isArchiveUnread = archiveUnreadResult !== null;

    return { isMatchUnread, isFriendUnread, isArchiveUnread };
  } catch (error) {
    console.error(
      'Error calculating chatroom unread status from SQLite:',
      error
    );
    throw error;
  }
};
