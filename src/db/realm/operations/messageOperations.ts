// import { Realm, UpdateMode } from 'realm';

// import { DBMessage } from '@types';

// const addOrUpdateMessageToRealm = ({
//   realm,
//   message,
// }: {
//   realm: Realm;
//   message: DBMessage;
// }) => {
//   realm.write(() => {
//     realm.create('Message', message, UpdateMode.Modified);
//   });
// };

// const getRealmMessageById = ({
//   realm,
//   messageId,
// }: {
//   realm: Realm;
//   messageId: string;
// }) => {
//   const items = realm.objects('Message');
//   const item = items.filtered('messageId == $0', messageId);
//   if (item.length > 0) {
//     return item[0];
//   }
// };

// const addMessageToRealm = ({
//   realm,
//   message,
// }: {
//   realm: Realm;
//   message: DBMessage;
// }) => {
//   realm.write(() => {
//     realm.create('Message', message, UpdateMode.Never);
//   });
// };

// const deleteMessageFromRealm = ({
//   realm,
//   messageId,
// }: {
//   realm: Realm;
//   messageId: string;
// }) => {
//   realm.write(() => {
//     const object = realm.objectForPrimaryKey('Message', messageId);
//     if (object) {
//       realm.delete(object);
//     }
//   });
// };

// const addMessagesToRealm = ({
//   realm,
//   messages,
// }: {
//   realm: Realm;
//   messages: DBMessage[];
// }) => {
//   realm.write(() => {
//     messages.forEach((obj) => {
//       realm.create('Message', obj, UpdateMode.Modified);
//     });
//   });
// };

// const deleteMessagesFromRealm = ({
//   realm,
//   messageIds,
// }: {
//   realm: Realm;
//   messageIds: string[];
// }) => {
//   realm.write(() => {
//     // Filter objects by primary keys
//     const objectsToDelete = realm
//       .objects('Message')
//       .filtered(`messageId IN $0`, messageIds);
//     // Delete the filtered objects
//     realm.delete(objectsToDelete);
//   });
// };
function addMessageToRealm() {}
function addMessagesToRealm() {}
function getRealmMessageById() {}
function deleteMessageFromRealm() {}
function deleteMessagesFromRealm() {}
function addOrUpdateMessageToRealm() {}
export {
  addMessageToRealm,
  addMessagesToRealm,
  getRealmMessageById,
  deleteMessageFromRealm,
  deleteMessagesFromRealm,
  addOrUpdateMessageToRealm,
};
