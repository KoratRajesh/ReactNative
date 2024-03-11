import { DBMessage } from '@types';
import { Realm } from 'realm';

const addMessageToRealm = ({ realm, message }) => {
  realm.create('Message', message, 'modified');
};

const deleteMessageFromRealm = ({
  realm,
  messageId,
}: {
  realm: Realm;
  messageId: string;
}) => {
  realm.write(() => {
    const object = realm.objectForPrimaryKey('Message', messageId);
    if (object) {
      realm.delete(object);
    }
  });
};

const addMessagesToRealm = ({
  realm,
  messages,
}: {
  realm: Realm;
  messages: DBMessage[];
}) => {
  console.log(realm, messages);
};

const deleteMessagesFromRealm = ({
  realm,
  messageIds,
}: {
  realm: Realm;
  messageIds: string[];
}) => {
  realm.write(() => {
    // Filter objects by primary keys
    const objectsToDelete = realm
      .objects('Message')
      .filtered(`messageId IN $0`, messageIds);
    // Delete the filtered objects
    realm.delete(objectsToDelete);
  });
};

export {
  addMessageToRealm,
  addMessagesToRealm,
  deleteMessageFromRealm,
  deleteMessagesFromRealm,
};
