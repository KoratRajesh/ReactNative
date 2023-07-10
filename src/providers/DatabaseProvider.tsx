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

export const DatabaseContext = createContext<Database | null>(null);
const database = new Database({
  adapter,
  modelClasses: [Message, Chatroom],
});
interface Props {
  children?: ReactNode;
}
export const DatabaseProvider = ({ children }: Props) => {
  return (
    <DatabaseContext.Provider value={database!}>
      {children}
    </DatabaseContext.Provider>
  );
};

const useDatabase = () => useContext(DatabaseContext);

export default useDatabase;
