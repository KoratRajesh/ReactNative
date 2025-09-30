// import { DBChatroom } from '@types';
// import { Realm, UpdateMode } from 'realm';

// const addChatroomToRealm = ({
//   realm,
//   chatroom,
// }: {
//   realm: Realm;
//   chatroom: DBChatroom;
// }) => {
//   realm.write(() => {
//     realm.create('Chatroom', chatroom, UpdateMode.Modified);
//   });
// };

// const addChatroomsToRealm = ({
//   realm,
//   chatrooms,
// }: {
//   realm: Realm;
//   chatrooms: DBChatroom[];
// }) => {
//   realm.write(() => {
//     chatrooms.forEach((chatroom) => {
//       realm.create('Chatroom', chatroom, UpdateMode.Modified);
//     });
//   });
// };

// const deleteChatroomFromRealm = ({
//   realm,
//   chatroomId,
// }: {
//   realm: Realm;
//   chatroomId: string;
// }) => {
//   realm.write(() => {
//     const object = realm.objectForPrimaryKey('Chatroom', chatroomId);
//     if (object) {
//       realm.delete(object);
//     }
//   });
// };

// export { deleteChatroomFromRealm, addChatroomToRealm, addChatroomsToRealm };
