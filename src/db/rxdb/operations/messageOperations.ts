import { DBMessage } from '../../../types';
import { getDatabase } from '../db';

const addOrUpdateMessageToRxDB = async ({
  message,
}: {
  message: DBMessage;
}) => {
  try {
    const database = await getDatabase();
    if (!database) {
      throw new Error('Database not initialized');
    }

    if (!database.collections.messages) {
      throw new Error('Messages collection not initialized');
    }

    const collection = database.collections.messages;
    console.log('💾 Upserting message:', message.messageId);
    await collection.upsert(message);
  } catch (err) {
    console.log('>>addOrUpdateMessageToRxDB', err);
  }
};

const getRxDBMessageById = async ({ messageId }: { messageId: string }) => {
  try {
    const database = await getDatabase();
    if (!database) {
      throw new Error('Database not initialized');
    }

    if (!database.collections.messages) {
      throw new Error('Messages collection not initialized');
    }
    const collection = database.collections.messages;
    const message = await collection
      .findOne({
        selector: {
          messageId: messageId,
        },
      })
      .exec();
    return message;
  } catch (err) {
    console.log('>>getRxDBMessageById', err);
  }
};

const addMessageToRxDB = async ({ message }: { message: DBMessage }) => {
  try {
    const database = await getDatabase();
    if (!database) {
      throw new Error('Database not initialized');
    }

    if (!database.collections.messages) {
      throw new Error('Messages collection not initialized');
    }
    const collection = database.collections.messages;
    await collection.insert(message);
  } catch (err) {
    console.log('>>addMessageToRxDB', err);
  }
};

const deleteMessageFromRxDB = async ({ messageId }: { messageId: string }) => {
  try {
    if (!messageId) {
      throw new Error('Message ID cannot be empty');
    }
    const database = await getDatabase();
    if (!database) {
      throw new Error('Database not initialized');
    }
    if (!database.collections.messages) {
      throw new Error('Messages collection not initialized');
    }
    const collection = database.collections.messages;
    const message = await collection
      .findOne({
        selector: {
          messageId: messageId,
        },
      })
      .exec();

    if (message) {
      await message.remove();
    }
  } catch (err) {
    console.log(err);
  }
};

const addMessagesToRxDB = async ({ messages }: { messages: DBMessage[] }) => {
  try {
    if (!messages.length) {
      throw new Error('Messages cannot be empty');
    }
    const database = await getDatabase();
    if (!database) {
      throw new Error('Database not initialized');
    }
    if (!database.collections.messages) {
      throw new Error('Messages collection not initialized');
    }
    const collection = database.collections.messages;
    const filteredMessages: DBMessage[] = [];
    for (let i = 0; i < messages.length; i++) {
      const newMessage = messages[i];
      const currentCachedMessage = await getRxDBMessageById({
        messageId: newMessage.messageId,
      });

      if (
        !currentCachedMessage ||
        currentCachedMessage?.updatedAt !== newMessage.updatedAt
      ) {
        filteredMessages.push(newMessage);
      }
    }
    if (!filteredMessages) {
      throw new Error('Filtered messages cannot be empty');
    }
    await collection.bulkUpsert(filteredMessages);
  } catch (err) {
    console.log('>>addMessagesToRxDB', err.message);
  }
};

const deleteMessagesFromRxDB = async ({
  messageIds,
}: {
  messageIds: string[];
}) => {
  try {
    const database = await getDatabase();
    if (!database) {
      throw new Error('Database not initialized');
    }
    if (!database.collections.messages) {
      throw new Error('Messages collection not initialized');
    }
    const collection = database.collections.messages;
    const messagesToDelete = await collection
      .find({
        selector: {
          messageId: {
            $in: messageIds,
          },
        },
      })
      .exec();

    await Promise.all(messagesToDelete.map((message) => message.remove()));
  } catch (err) {
    console.log('>>deleteMessagesFromRxDB', err);
  }
};

const getMessagesByChatroomId = async ({
  chatroomId,
  limit,
  skip = 0,
}: {
  chatroomId: string;
  limit?: number;
  skip?: number;
}) => {
  try {
    const database = await getDatabase();
    if (!database) {
      throw new Error('Database not initialized');
    }
    if (!database.collections.messages) {
      throw new Error('Messages collection not initialized');
    }
    const collection = database.collections.messages;
    let query = collection.find({
      selector: {
        chatroomId: chatroomId,
      },
      sort: [{ createdAt: 'desc' }],
      skip: skip,
    });

    if (limit) {
      query = query.limit(limit);
    }

    return await query.exec();
  } catch (err) {
    console.log('>>getMessagesByChatroomId', err);
  }
};

const getMessagesCount = async ({ chatroomId }: { chatroomId?: string }) => {
  try {
    const database = await getDatabase();
    if (!database) {
      throw new Error('Database not initialized');
    }
    if (!database.collections.messages) {
      throw new Error('Messages collection not initialized');
    }
    const collection = database.collections.messages;
    const selector = chatroomId ? { chatroomId } : {};

    return await collection
      .count({
        selector,
      })
      .exec();
  } catch (err) {
    console.log('>>getMessagesCount', err);
  }
};

export {
  addMessageToRxDB,
  addMessagesToRxDB,
  getRxDBMessageById,
  deleteMessageFromRxDB,
  deleteMessagesFromRxDB,
  addOrUpdateMessageToRxDB,
  getMessagesByChatroomId,
  getMessagesCount,
};
