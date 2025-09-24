import { RxDocument } from 'rxdb/plugins/core';
import type { Subscription } from 'rxjs';
import { DBMessage } from '../../../types';
import { getDatabase } from '../db';

export interface MessageSnapshot {
  messages: RxDocument<DBMessage>[];
  subscribe: (callback: (messages: RxDocument<DBMessage>[]) => void) => () => void;
}

/**
 * Get a snapshot of messages for a specific chatroom with real-time updates
 */
export const getMessageSnapshotByChatroomId = ({
  chatroomId,
  limit,
  skip = 0,
}: {
  chatroomId: string;
  limit?: number;
  skip?: number;
}): MessageSnapshot => {
  return {
    messages: [],
    subscribe: (callback: (messages: RxDocument<DBMessage>[]) => void) => {
      console.log('🔔 Setting up message subscription for chatroom:', chatroomId);
      
      let subscription: Subscription | null = null;
      
      // Initialize database and set up subscription
      const initSubscription = async () => {
        try {
          const database = await getDatabase();
          
          if (!database) {
            throw new Error('Database not initialized');
          }
          
          if (!database.collections || !database.collections.messages) {
            throw new Error('Messages collection not found. Database collections: ' + Object.keys(database.collections || {}));
          }
          
          const collection = database.collections.messages;
          console.log('📦 Messages collection found:', !!collection);
          
          let query = collection.find({
            selector: {
              chatroomId: chatroomId
            },
            sort: [{ createdAt: 'desc' }],
            skip: skip
          });
          
          if (limit) {
            query = query.limit(limit);
          }

          const observable = query.$;
          
          subscription = observable.subscribe((messages) => {
            console.log('📨 Received', messages.length, 'messages for chatroom:', chatroomId);
            callback(messages);
          });
          
        } catch (error) {
          console.error('❌ Error setting up message subscription:', error);
          callback([]); // Return empty array on error
        }
      };
      
      initSubscription();
      
      return () => {
        console.log('🔇 Unsubscribing from messages for chatroom:', chatroomId);
        if (subscription) {
          subscription.unsubscribe();
        }
      };
    }
  };
};

/**
 * Get a snapshot of all messages with real-time updates
 */
export const getAllMessagesSnapshot = ({
  limit,
  skip = 0,
}: {
  limit?: number;
  skip?: number;
}): MessageSnapshot => {
  return {
    messages: [],
    subscribe: (callback: (messages: RxDocument<DBMessage>[]) => void) => {
      console.log('🔔 Setting up all messages subscription');
      
      let subscription: Subscription | null = null;
      
      const initSubscription = async () => {
        try {
          const database = await getDatabase();
          
          if (!database || !database.collections.messages) {
            throw new Error('Messages collection not found');
          }
          
          const collection = database.collections.messages;
  
          let query = collection.find({
            sort: [{ createdAt: 'desc' }],
            skip: skip
          });
          
          if (limit) {
            query = query.limit(limit);
          }

          const observable = query.$;
          
          subscription = observable.subscribe((messages) => {
            console.log('📨 Received', messages.length, 'total messages');
            callback(messages);
          });
          
        } catch (error) {
          console.error('❌ Error setting up all messages subscription:', error);
          callback([]);
        }
      };
      
      initSubscription();
      
      return () => {
        console.log('🔇 Unsubscribing from all messages');
        if (subscription) {
          subscription.unsubscribe();
        }
      };
    }
  };
};

/**
 * Get a snapshot of a specific message with real-time updates
 */
export const getMessageSnapshotById = ({
  messageId,
}: {
  messageId: string;
}) => {
  return {
    message: null,
    subscribe: (callback: (message: RxDocument<DBMessage> | null) => void) => {
      console.log('🔔 Setting up message by ID subscription for:', messageId);
      
      let subscription: Subscription | null = null;
      
      const initSubscription = async () => {
        try {
          const database = await getDatabase();
          
          if (!database || !database.collections.messages) {
            throw new Error('Messages collection not found');
          }
          
          const collection = database.collections.messages;
          
          const query = collection.findOne({
            selector: {
              messageId: messageId
            }
          });

          const observable = query.$;
          
          subscription = observable.subscribe((message) => {
            console.log('📨 Received message by ID:', messageId, !!message);
            callback(message);
          });
          
        } catch (error) {
          console.error('❌ Error setting up message by ID subscription:', error);
          callback(null);
        }
      };
      
      initSubscription();
      
      return () => {
        console.log('🔇 Unsubscribing from message by ID:', messageId);
        if (subscription) {
          subscription.unsubscribe();
        }
      };
    }
  };
};

/**
 * Get count snapshot with real-time updates
 */
export const getMessageCountSnapshot = ({
  chatroomId,
}: {
  chatroomId?: string;
}) => {
  return {
    count: 0,
    subscribe: (callback: (count: number) => void) => {
      console.log('🔔 Setting up message count subscription for chatroom:', chatroomId || 'all');
      
      let subscription: Subscription | null = null;
      
      const initSubscription = async () => {
        try {
          const database = await getDatabase();
          
          if (!database || !database.collections.messages) {
            throw new Error('Messages collection not found');
          }
          
          const collection = database.collections.messages;
          const selector = chatroomId ? { chatroomId } : {};
          
          const query = collection.count({
            selector
          });

          const observable = query.$;
          
          subscription = observable.subscribe((count) => {
            console.log('📊 Received message count:', count, 'for chatroom:', chatroomId || 'all');
            callback(count);
          });
          
        } catch (error) {
          console.error('❌ Error setting up message count subscription:', error);
          callback(0);
        }
      };
      
      initSubscription();
      
      return () => {
        console.log('🔇 Unsubscribing from message count for chatroom:', chatroomId || 'all');
        if (subscription) {
          subscription.unsubscribe();
        }
      };
    }
  };
};

