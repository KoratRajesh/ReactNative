export const NOTIFICATION_TABLE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS notifications (
    notificationId TEXT PRIMARY KEY,
    notification TEXT NOT NULL,
    createdAt REAL NOT NULL,
    updatedAt REAL NOT NULL,
    expireAt REAL NOT NULL,
    isDeleted INTEGER NOT NULL DEFAULT 0
  );
`;

export const NOTIFICATION_INDEXES = [
  'CREATE INDEX IF NOT EXISTS idx_notifications_createdAt ON notifications(createdAt);',
  'CREATE INDEX IF NOT EXISTS idx_notifications_expireAt ON notifications(expireAt);',
  'CREATE INDEX IF NOT EXISTS idx_notifications_isDeleted ON notifications(isDeleted);',
];
