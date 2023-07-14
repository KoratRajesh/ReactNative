import { ReactNode } from 'react';
import { Database } from '@nozbe/watermelondb';
import { createContext, useContext } from 'react';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import schema from '@db/schema';

import { Chatroom, Message } from '@db';

const adapter = new SQLiteAdapter({
  schema,
  jsi: true,
  onSetUpError: (error) => {
    console.error(error);
  },
});

const database = new Database({
  adapter,
  modelClasses: [Message, Chatroom],
});

export const DatabaseContext = createContext<Database | null>(null);

export const useDatabase = () => {
  const database = useContext(DatabaseContext);
  if (!database) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return database;
};

interface Props {
  children?: ReactNode;
}
export const DatabaseProvider = ({ children }: Props) => {
  return (
    <DatabaseContext.Provider value={database}>
      {children}
    </DatabaseContext.Provider>
  );
};

export default DatabaseProvider;
