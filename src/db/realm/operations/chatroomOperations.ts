import { AnalyticsManager, EventEnum } from '@managers';
import { primitiveStorage } from '@storage';
import { DBChatroom } from '@types';
import { Realm, UpdateMode } from 'realm';

const addChatroomToRealm = ({
  realm,
  chatroom,
}: {
  realm: Realm;
  chatroom: DBChatroom;
}) => {
  try {
    realm.write(() => {
      realm.create('Chatroom', chatroom, UpdateMode.Modified);
    });
  } catch (error) {
    console.error('Error adding chatroom to realm:', error);
    AnalyticsManager.logEvent({
      eventName: 'addChatroomToRealmError',
      eventType: EventEnum.ChatroomV2,
      properties: {
        errorMessage: error instanceof Error ? error.message : 'Unknown_error',
        userId: primitiveStorage.getNumber('userId') || -1,
      },
    });
  }
};

const addChatroomsToRealm = ({
  realm,
  chatrooms,
}: {
  realm: Realm;
  chatrooms: DBChatroom[];
}) => {
  try {
    realm.write(() => {
      chatrooms.forEach((chatroom) => {
        realm.create('Chatroom', chatroom, UpdateMode.Modified);
      });
    });
  } catch (error) {
    console.error('Error adding chatrooms to realm:', error);
    AnalyticsManager.logEvent({
      eventName: 'addChatroomsToRealmError',
      eventType: EventEnum.ChatroomV2,
      properties: {
        errorMessage: error instanceof Error ? error.message : 'Unknown_error',
        userId: primitiveStorage.getNumber('userId') || -1,
      },
    });
  }
};

const deleteChatroomFromRealm = ({
  realm,
  chatroomId,
}: {
  realm: Realm;
  chatroomId: string;
}) => {
  try {
    realm.write(() => {
      const object = realm.objectForPrimaryKey('Chatroom', chatroomId);
      if (object) {
        realm.delete(object);
      }
    });
  } catch (error) {
    console.error('Error deleting chatroom from realm:', error);
    AnalyticsManager.logEvent({
      eventName: 'deleteChatroomFromRealmError',
      eventType: EventEnum.ChatroomV2,
      properties: {
        errorMessage: error instanceof Error ? error.message : 'Unknown_error',
        userId: primitiveStorage.getNumber('userId') || -1,
      },
    });
  }
};

export { deleteChatroomFromRealm, addChatroomToRealm, addChatroomsToRealm };
