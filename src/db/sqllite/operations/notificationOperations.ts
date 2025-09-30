import * as SQLite from 'expo-sqlite';
import { DBNotificationItem } from '@types';

export const addOrUpdateNotificationToSQLite = async (
  db: SQLite.SQLiteDatabase,
  notification: DBNotificationItem
): Promise<void> => {
  try {
    const values = [
      notification.notificationId,
      notification.notification,
      notification.createdAt,
      notification.updatedAt,
      notification.expireAt,
      notification.isDeleted ? 1 : 0,
    ];

    await db.runAsync(
      `INSERT OR REPLACE INTO notifications (notificationId, notification, createdAt, updatedAt, expireAt, isDeleted)
       VALUES (?, ?, ?, ?, ?, ?)`,
      values
    );
  } catch (error) {
    console.error('Error adding/updating notification:', error);
    throw error;
  }
};

export const addNotificationToSQLite = async (
  db: SQLite.SQLiteDatabase,
  notification: DBNotificationItem
): Promise<void> => {
  try {
    const values = [
      notification.notificationId,
      notification.notification,
      notification.createdAt,
      notification.updatedAt,
      notification.expireAt,
      notification.isDeleted ? 1 : 0,
    ];

    await db.runAsync(
      `INSERT INTO notifications (notificationId, notification, createdAt, updatedAt, expireAt, isDeleted)
       VALUES (?, ?, ?, ?, ?, ?)`,
      values
    );
  } catch (error) {
    console.error('Error adding notification:', error);
    throw error;
  }
};

export const deleteNotificationFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  notificationId: string
): Promise<void> => {
  try {
    await db.runAsync(`DELETE FROM notifications WHERE notificationId = ?`, [
      notificationId,
    ]);
  } catch (error) {
    console.error('Error deleting notification:', error);
    throw error;
  }
};

export const addNotificationsToSQLite = async (
  db: SQLite.SQLiteDatabase,
  notifications: DBNotificationItem[]
): Promise<void> => {
  try {
    // Handle empty array
    if (!notifications || notifications.length === 0) {
      return;
    }

    for (const notification of notifications) {
      try {
        const values = [
          notification.notificationId,
          notification.notification,
          notification.createdAt,
          notification.updatedAt,
          notification.expireAt,
          notification.isDeleted ? 1 : 0,
        ];

        await db.runAsync(
          `INSERT OR REPLACE INTO notifications (notificationId, notification, createdAt, updatedAt, expireAt, isDeleted)
           VALUES (?, ?, ?, ?, ?, ?)`,
          values
        );
      } catch (individualError) {
        console.error(
          `Error adding notification ${notification.notificationId}:`,
          individualError
        );
      }
    }
  } catch (error) {
    console.error('Error adding notifications:', error);
    throw error;
  }
};

export const deleteNotificationsFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  notificationIds: string[]
): Promise<void> => {
  try {
    // Handle empty array
    if (!notificationIds || notificationIds.length === 0) {
      return;
    }

    // Create placeholders for the IN clause
    const placeholders = notificationIds.map(() => '?').join(',');

    await db.runAsync(
      `DELETE FROM notifications WHERE notificationId IN (${placeholders})`,
      notificationIds
    );
  } catch (error) {
    console.error('Error deleting notifications:', error);
    throw error;
  }
};

export const getAllNotificationsFromSQLite = async (
  db: SQLite.SQLiteDatabase
): Promise<DBNotificationItem[]> => {
  try {
    const result = await db.getAllAsync<DBNotificationItem>(
      `SELECT * FROM notifications WHERE isDeleted = 0 AND (expireAt = -1 OR expireAt > $0) ORDER BY createdAt DESC`,
      [Date.now()]
    );

    return result.map((row) => ({
      ...row,
      isDeleted: Boolean(row.isDeleted),
    }));
  } catch (error) {
    console.error('Error getting all notifications:', error);
    throw error;
  }
};

export const getNotificationByIdFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  notificationId: string
): Promise<DBNotificationItem | null> => {
  try {
    const result = await db.getFirstAsync<DBNotificationItem>(
      `SELECT * FROM notifications WHERE notificationId = ? AND isDeleted = 0`,
      [notificationId]
    );

    if (!result) {
      return null;
    }

    return {
      ...result,
      isDeleted: Boolean(result.isDeleted),
    };
  } catch (error) {
    console.error('Error getting notification by id:', error);
    throw error;
  }
};
