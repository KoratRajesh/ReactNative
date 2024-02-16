import { Chatroom, Message as DBMessage } from '@db';
import { Message } from '@types';
import { Database, Model, Q } from '@nozbe/watermelondb';
import { ChatRoom } from '@types';
import React from 'react';

interface Props {
  database: Database;
  chatrooms: ChatRoom[];
  chatListType: 'archived' | 'friends' | 'matchesAndOutreach' | 'deleted';
  queryType: 'empty' | 'nonEmpty' | 'both';
  userId: number;
}

const writeChatroomsToDb = async ({
  database,
  chatrooms,
  chatListType,
  userId,
}: Props) => {
  if (chatrooms.length == 0) {
    return;
  }
  const chatCollection = database.get('chatrooms');
  await database.write(async () => {
    const allRecords = await chatCollection.query().fetch();

    const deleted = allRecords.map((message) =>
      message.prepareDestroyPermanently()
    );
    await database.batch(deleted);
  });
  await database.write(async () => {
    const operations = [] as Model[];

    for (const room of chatrooms) {
      try {
        const chatroomCount = await database
          .get('chatrooms')
          .query(Q.where('chatroom_id', room.chatRoomId))
          .fetchCount();

        if (chatroomCount == 0) {
          const newChatroom = database
            .get('chatrooms')
            .prepareCreate((chatroom: Chatroom) => {
              chatroom.chatroomId = room.chatRoomId;
              chatroom.chatroom = JSON.stringify(room);
              chatroom.lastMessageTime =
                room.lastMessageDetails?.createdAt ?? null;
              chatroom.type = room.type;
              chatroom.isDeleted =
                (room.invisibleToUserIds?.includes(userId) || room.isClosed) ??
                false;
              chatroom.isArchived = chatListType === 'archived';
              chatroom.lastMessageDetails = room.lastMessageDetails
                ? JSON.stringify(room.lastMessageDetails)
                : null;
            });
          operations.push(newChatroom);
        } else {
          const chatroomList = await database
            .get('chatrooms')
            .query(Q.where('chatroom_id', room.chatRoomId))
            .fetch();

          const chatroom = chatroomList[0] as Chatroom;
          if (chatroom.chatroom === JSON.stringify(room)) {
            continue;
          }
          const updatedChatroom = chatroom.prepareUpdate(() => {
            chatroom.chatroom = JSON.stringify(room);
            chatroom.lastMessageTime =
              room.lastMessageDetails?.createdAt ?? null;
            chatroom.type = room.type;
            chatroom.isDeleted =
              (room.invisibleToUserIds?.includes(userId) || room.isClosed) ??
              false;
            chatroom.isArchived = chatListType === 'archived';
            chatroom.lastMessageDetails = room.lastMessageDetails
              ? JSON.stringify(room.lastMessageDetails)
              : null;
          });
          operations.push(updatedChatroom);
        }
      } catch (err) {
        console.log(err);
      }
    }

    await database.batch(operations);
  });
};

const writeChatroomToDb = async ({
  database,
  chatroom,
  chatListType,
  userId,
}: {
  database: Database;
  chatroom: ChatRoom;
  chatListType: 'archived' | 'friends' | 'matchesAndOutreach' | 'deleted';
  queryType: 'empty' | 'nonEmpty' | 'both';
  userId: number;
}) => {
  const chatroomList = await database
    .get('chatrooms')
    .query(Q.where('chatroom_id', chatroom.chatRoomId))
    .fetch();

  if (chatroomList.length > 0) {
    const dbChatroom = chatroomList[0] as Chatroom;
    if (dbChatroom.chatroom === JSON.stringify(chatroom)) {
      return;
    }
  }

  await database.write(async () => {
    try {
      const chatroomCount = await database
        .get('chatrooms')
        .query(Q.where('chatroom_id', chatroom.chatRoomId))
        .fetchCount();

      if (chatroomCount == 0) {
        await database.get('chatrooms').create((dbChatroom: Chatroom) => {
          dbChatroom.chatroomId = chatroom.chatRoomId;
          dbChatroom.chatroom = JSON.stringify(chatroom);
          dbChatroom.lastMessageTime =
            chatroom.lastMessageDetails?.createdAt ?? null;
          dbChatroom.type = chatroom.type;
          dbChatroom.isDeleted =
            (chatroom.invisibleToUserIds?.includes(userId) ||
              chatroom.isClosed) ??
            false;
          dbChatroom.isArchived = chatListType === 'archived';
          dbChatroom.lastMessageDetails = chatroom.lastMessageDetails
            ? JSON.stringify(chatroom.lastMessageDetails)
            : null;
        });
      } else {
        const chatroomList = await database
          .get('chatrooms')
          .query(Q.where('chatroom_id', chatroom.chatRoomId))
          .fetch();

        const dbchatroom = chatroomList[0] as Chatroom;
        if (dbchatroom.chatroom === JSON.stringify(chatroom)) {
          return;
        }
        await dbchatroom.update(() => {
          dbchatroom.chatroom = JSON.stringify(chatroom);
          dbchatroom.lastMessageTime =
            chatroom.lastMessageDetails?.createdAt ?? null;
          dbchatroom.type = chatroom.type;
          dbchatroom.isDeleted =
            (chatroom.invisibleToUserIds?.includes(userId) ||
              chatroom.isClosed) ??
            false;
          dbchatroom.isArchived = chatListType === 'archived';
          dbchatroom.lastMessageDetails = chatroom.lastMessageDetails
            ? JSON.stringify(chatroom.lastMessageDetails)
            : null;
        });
      }
    } catch (err) {
      console.log(err);
    }
  });
};

const removeChatroomFromDb = async ({
  database,
  chatroomId,
}: {
  database: Database;
  chatroomId: string;
}) => {
  await database.write(async () => {
    const chatroom = await database
      .get('chatrooms')
      .query(Q.where('chatroom_id', chatroomId))
      .fetch();
    if (chatroom.length > 0) await chatroom[0].destroyPermanently();
  });
};

// @text('chatroom_id') chatroomId;
// @json('chatroom', sanitizeChatroom) chatroom;
// @field('last_message_time') lastMessageTime;
// @field('is_bff_match') isBffMatch;
// @text('type') type;
// @field('is_archived') date;

// const getInitialDataFromDB = (
//   database: Database,
//   chatListType: string,
//   chatRoomTypeValue: string
// ): ChatRoom[] => {
//   database
//     .get('chatrooms')
//     .query(Q.where('type', chatListType))
//     .fetch()
//     .then((chatrooms) => {
//       const parsedChatrooms = [] as Chatroom[];
//       for (const room of chatrooms) {
//         const chatroom = room as Chatroom;
//         parsedChatrooms.push(JSON.parse(chatroom.chatroom));
//       }
//       return parsedChatrooms;
//     });
// };

const archiveChatroomInDB = async ({
  archive,
  chatroomId,
  database,
}: {
  archive: boolean;
  chatroomId: string;
  database: Database;
}) => {
  await database.write(async () => {
    const chatroom = (await database
      .get('chatrooms')
      .query(Q.where('chatroom_id', chatroomId))
      .fetch()) as Chatroom[];

    if (chatroom.length > 0) {
      console.log('found chatroom', archive);
      await chatroom[0].update(() => {
        chatroom[0].isArchived = archive;
      });
    }
  });
};

const addMessagesToDB = async ({
  database,
  messages,
  chatroomId,
  messagesRef,
}: {
  database: Database;
  messages: Message[];
  chatroomId: string;
  messagesRef: React.RefObject<Set<string>>;
}) => {
  if (messages.length == 0) {
    return;
  }
  await database.write(async () => {
    const operations = [] as Model[];
    for (const message of messages) {
      if (message.type === 'dateStamp' || message.isDeleted) continue;
      try {
        const messageList = await database
          .get('messages')
          .query(Q.where('message_id', message.messageId))
          .fetch();

        if (messageList.length === 0) {
          if (messagesRef) {
            if (messagesRef.current?.has(message.messageId)) {
              messagesRef.current?.add(message.messageId);
              const newMessage = database
                .get('messages')
                .prepareCreate((msg: DBMessage) => {
                  msg.chatroomId = chatroomId;
                  msg.chatMessage = JSON.stringify(message);
                  msg.messageId = message.messageId;
                  msg.status = message.sendStatus;
                  msg.createdAt = message.createdAt;
                  msg.updatedAt = message.updatedAt;
                  msg.type = message.type;
                });
              operations.push(newMessage);
            }
          } else {
            const newMessage = database
              .get('messages')
              .prepareCreate((msg: DBMessage) => {
                msg.chatroomId = chatroomId;
                msg.chatMessage = JSON.stringify(message);
                msg.messageId = message.messageId;
                msg.status = message.sendStatus;
                msg.createdAt = message.createdAt;
                msg.updatedAt = message.updatedAt;
                msg.type = message.type;
              });
            operations.push(newMessage);
          }
        } else {
          const msg = messageList[0] as DBMessage;
          if (msg.updatedAt === message.updatedAt) continue;
          const updatedMessage = msg.prepareUpdate(() => {
            msg.chatMessage = JSON.stringify(message);
            msg.messageId = message.messageId;
            msg.status = message.sendStatus;
            msg.createdAt = message.createdAt;
            msg.updatedAt = message.updatedAt;
            msg.type = message.type;
          });
          operations.push(updatedMessage);
        }
      } catch (err) {
        console.log('error storing to db');
        console.log(err);
      }
    }
    await database.batch(operations);
    console.log('added messages to db');
  });
};

const getChatroomFromDB = async ({
  database,
  chatroomId,
}: {
  database: Database;
  chatroomId: string;
}) => {
  const chatroomList = await database
    .get('chatrooms')
    .query(Q.where('chatroom_id', chatroomId))
    .fetch();
  if (chatroomList.length > 0) {
    return chatroomList[0] as Chatroom;
  }
};

const addMessageToDB = async ({
  database,
  chatroomId,
  message,
  messagesRef,
}) => {
  const messageList = await database
    .get('messages')
    .query(Q.where('message_id', message.messageId))
    .fetch();
  if (messageList.length > 0) {
    const msg = messageList[0] as DBMessage;
    if (msg.updatedAt === message.updatedAt) return;
  }

  await database.write(async () => {
    try {
      if (messageList.length === 0) {
        if (messagesRef) {
          if (!messagesRef.current?.has(message.messageId)) {
            messagesRef.current?.add(message.messageId);
            await database.get('messages').create((msg: DBMessage) => {
              msg.chatroomId = chatroomId;
              msg.chatMessage = JSON.stringify(message);
              msg.messageId = message.messageId;
              msg.status = message.sendStatus;
              msg.createdAt = message.createdAt;
              msg.updatedAt = message.updatedAt;
              msg.type = message.type;
            });
          }
        } else {
          await database.get('messages').create((msg: DBMessage) => {
            msg.chatroomId = chatroomId;
            msg.chatMessage = JSON.stringify(message);
            msg.messageId = message.messageId;
            msg.status = message.sendStatus;
            msg.createdAt = message.createdAt;
            msg.updatedAt = message.updatedAt;
            msg.type = message.type;
          });
        }
      } else {
        const msg = messageList[0] as DBMessage;
        if (msg.updatedAt === message.updatedAt) return;

        await msg.update(() => {
          msg.chatMessage = JSON.stringify(message);
          msg.messageId = message.messageId;
          msg.status = message.sendStatus;
          msg.createdAt = message.createdAt;
          msg.updatedAt = message.updatedAt;
          msg.type = message.type;
        });
      }
    } catch (err) {
      console.log('error storing to db');
      console.log(err);
    }
  });
};

const forceAddMessageToDB = async ({
  database,
  chatroomId,
  message,
  messagesRef,
}) => {
  const messageList = await database
    .get('messages')
    .query(Q.where('message_id', message.messageId))
    .fetch();

  await database.write(async () => {
    try {
      if (messageList.length === 0) {
        if (messagesRef) {
          if (!messagesRef.current?.has(message.messageId)) {
            messagesRef.current?.add(message.messageId);
            await database.get('messages').create((msg: DBMessage) => {
              msg.chatroomId = chatroomId;
              msg.chatMessage = JSON.stringify(message);
              msg.messageId = message.messageId;
              msg.status = message.sendStatus;
              msg.createdAt = message.createdAt;
              msg.updatedAt = message.updatedAt;
              msg.type = message.type;
            });
          }
        } else {
          await database.get('messages').create((msg: DBMessage) => {
            msg.chatroomId = chatroomId;
            msg.chatMessage = JSON.stringify(message);
            msg.messageId = message.messageId;
            msg.status = message.sendStatus;
            msg.createdAt = message.createdAt;
            msg.updatedAt = message.updatedAt;
            msg.type = message.type;
          });
        }
      } else {
        const msg = messageList[0] as DBMessage;

        await msg.update(() => {
          msg.chatMessage = JSON.stringify(message);
          msg.messageId = message.messageId;
          msg.status = message.sendStatus;
          msg.createdAt = message.createdAt;
          msg.updatedAt = message.updatedAt;
          msg.type = message.type;
        });
      }
    } catch (err) {
      console.log('error storing to db');
      console.log(err);
    }
  });
};

const deleteMessageFromDB = async ({ database, messageId }) => {
  await database.write(async () => {
    try {
      const messageList = await database
        .get('messages')
        .query(Q.where('message_id', messageId))
        .fetch();
      if (messageList.length > 0) {
        const msg = messageList[0] as DBMessage;
        await msg.destroyPermanently();
      }
    } catch (err) {
      console.log('error deleting from db');
      console.log(err);
    }
  });
};

const updateLastMessageForChatroom = async ({
  database,
  chatroomId,
  message,
}: {
  database: Database;
  chatroomId: string;
  message: Message;
}) => {
  if (message.type === 'dateStamp') return;
  await database.write(async () => {
    try {
      const chatroomList = await database
        .get('chatrooms')
        .query(Q.where('chatroom_id', chatroomId))
        .fetch();
      if (chatroomList.length > 0) {
        const chatroom = chatroomList[0] as Chatroom;
        await chatroom.update(() => {
          chatroom.lastMessageDetails = JSON.stringify(message);
          chatroom.lastMessageTime = message.createdAt;
        });
      }
    } catch (err) {
      console.log('error updating last message for chatroom');
      console.log(err);
    }
  });
};

const removeMessageFromDB = async ({ database, messageId }) => {
  await database.write(async () => {
    try {
      const messageList = await database
        .get('messages')
        .query(Q.where('message_id', messageId))
        .fetch();
      if (messageList.length > 0) {
        const msg = messageList[0] as DBMessage;
        await msg.destroyPermanently();
      }
    } catch (err) {
      console.log('error deleting from db');
      console.log(err);
    }
  });
};

const checkIfAnyChatroomIsUnread = async ({ database, userId }) => {
  const chatroomList = await database
    .get('chatrooms')
    .query(
      Q.and(
        Q.where('chatroom', Q.notEq(null)),
        Q.where('is_archived', Q.eq(false))
      )
    )
    .fetch();

  for (const chatroom of chatroomList) {
    const chatRoom = chatroom as Chatroom;
    if (chatRoom.chatroom) {
      const parsedChatroom = JSON.parse(chatRoom.chatroom) as ChatRoom;
      const lastMessageDetails = parsedChatroom.lastMessageDetails;
      const users = parsedChatroom.userList;
      const user = users.find((user) => user.userId === userId);
      const lastReadTime = user?.lastReadTime ?? 0;

      if (parsedChatroom.isDeleted || lastMessageDetails?.type === 'memeDrop')
        continue;

      if (
        (!!lastMessageDetails &&
          lastMessageDetails.createdAt > lastReadTime &&
          lastMessageDetails.senderId !== userId) ||
        lastReadTime === 0
      )
        return true;
    }
  }
  return false;
};

const checkIfAnyArchivedChatroomIsUnread = async ({ database, userId }) => {
  const chatroomList = await database
    .get('chatrooms')
    .query(
      Q.and(
        Q.where('chatroom', Q.notEq(null)),
        Q.where('is_archived', Q.eq(true))
      )
    )
    .fetch();

  for (const chatroom of chatroomList) {
    const chatRoom = chatroom as Chatroom;
    if (chatRoom.chatroom) {
      const parsedChatroom = JSON.parse(chatRoom.chatroom) as ChatRoom;
      const lastMessageDetails = parsedChatroom.lastMessageDetails;
      const users = parsedChatroom.userList;
      const user = users.find((user) => user.userId === userId);
      const lastReadTime = user?.lastReadTime ?? 0;
      const isArchived = parsedChatroom.archived?.includes(userId) ?? false;
      if (
        parsedChatroom.isDeleted ||
        lastMessageDetails?.type === 'memeDrop' ||
        !isArchived
      )
        continue;

      if (
        (!!lastMessageDetails &&
          lastMessageDetails.createdAt > lastReadTime &&
          lastMessageDetails.senderId !== userId) ||
        lastReadTime === 0
      )
        return true;
    }
  }
  return false;
};

const checkIfAnyMatchChatroomIsUnread = async ({ database, userId }) => {
  const chatroomList = await database
    .get('chatrooms')
    .query(
      Q.and(
        Q.where('chatroom', Q.notEq(null)),
        Q.where('type', Q.eq('MATCH')),
        Q.where('is_archived', false)
      )
    )
    .fetch();

  for (const chatroom of chatroomList) {
    const chatRoom = chatroom as Chatroom;
    if (chatRoom.chatroom) {
      const parsedChatroom = JSON.parse(chatRoom.chatroom) as ChatRoom;
      const lastMessageDetails = parsedChatroom.lastMessageDetails;
      const users = parsedChatroom.userList;
      const user = users.find((user) => user.userId === userId);
      const lastReadTime = user?.lastReadTime ?? 0;

      if (parsedChatroom.isDeleted || lastMessageDetails?.type === 'memeDrop')
        continue;

      if (
        (!!lastMessageDetails &&
          lastMessageDetails.createdAt > lastReadTime &&
          lastMessageDetails.senderId !== userId) ||
        lastReadTime === 0
      )
        return true;
    }
  }
  return false;
};

const checkIfAnyFriendChatroomIsUnread = async ({ database, userId }) => {
  const chatroomList = await database
    .get('chatrooms')
    .query(
      Q.and(
        Q.where('chatroom', Q.notEq(null)),
        Q.where('type', Q.eq('FRIEND')),
        Q.where('is_archived', false)
      )
    )
    .fetch();

  for (const chatroom of chatroomList) {
    const chatRoom = chatroom as Chatroom;
    if (chatRoom.chatroom) {
      const parsedChatroom = JSON.parse(chatRoom.chatroom) as ChatRoom;
      const lastMessageDetails = parsedChatroom.lastMessageDetails;
      const users = parsedChatroom.userList;
      const user = users.find((user) => user.userId === userId);
      const lastReadTime = user?.lastReadTime ?? 0;

      if (parsedChatroom.isDeleted || lastMessageDetails?.type === 'memeDrop')
        continue;

      if (
        (!!lastMessageDetails &&
          lastMessageDetails.createdAt > lastReadTime &&
          lastMessageDetails.senderId !== userId) ||
        lastReadTime === 0
      )
        return true;
    }
  }
  return false;
};

const getMessageFromDB = async ({
  database,
  messageId,
}: {
  database: Database;
  messageId: string;
}) => {
  const messageList = await database
    .get('messages')
    .query(Q.where('message_id', messageId))
    .fetch();

  if (messageList.length > 0) {
    return messageList[0];
  } else {
    return null;
  }
};
export {
  writeChatroomsToDb,
  removeChatroomFromDb,
  archiveChatroomInDB,
  getMessageFromDB,
  getChatroomFromDB,
  writeChatroomToDb,
  addMessagesToDB,
  addMessageToDB,
  checkIfAnyFriendChatroomIsUnread,
  checkIfAnyMatchChatroomIsUnread,
  deleteMessageFromDB,
  updateLastMessageForChatroom,
  removeMessageFromDB,
  checkIfAnyArchivedChatroomIsUnread,
  checkIfAnyChatroomIsUnread,
  forceAddMessageToDB,
};
