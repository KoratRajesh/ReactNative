// import { Realm, UpdateMode } from 'realm';

// import { DBNotificationItem } from '@types';

// const addOrUpdateNotificationToRealm = ({
//   realm,
//   notification,
// }: {
//   realm: Realm;
//   notification: DBNotificationItem;
// }) => {
//   realm.write(() => {
//     realm.create('NotificationItem', notification, UpdateMode.Modified);
//   });
// };

// const addNotificationToRealm = ({
//   realm,
//   notification,
// }: {
//   realm: Realm;
//   notification: DBNotificationItem;
// }) => {
//   realm.write(() => {
//     realm.create('NotificationItem', notification, UpdateMode.Never);
//   });
// };

// const deleteNotificationFromRealm = ({
//   realm,
//   notificationId,
// }: {
//   realm: Realm;
//   notificationId: string;
// }) => {
//   realm.write(() => {
//     const object = realm.objectForPrimaryKey(
//       'NotificationItem',
//       notificationId
//     );
//     if (object) {
//       realm.delete(object);
//     }
//   });
// };

// const addNotificationsToRealm = ({
//   realm,
//   notifications,
// }: {
//   realm: Realm;
//   notifications: DBNotificationItem[];
// }) => {
//   realm.write(() => {
//     notifications.forEach((obj) => {
//       realm.create('NotificationItem', obj, UpdateMode.Modified);
//     });
//   });
// };

// const deleteNotificationsFromRealm = ({
//   realm,
//   notificationIds,
// }: {
//   realm: Realm;
//   notificationIds: string[];
// }) => {
//   realm.write(() => {
//     // Filter objects by primary keys
//     const objectsToDelete = realm
//       .objects('NotificationItem')
//       .filtered(`notificationId IN $0`, notificationIds);
//     // Delete the filtered objects
//     realm.delete(objectsToDelete);
//   });
// };

function addOrUpdateNotificationToRealm() {}
function deleteNotificationFromRealm() {}
function addNotificationToRealm() {}
function addNotificationsToRealm() {}
function deleteNotificationsFromRealm() {}
export {
  addOrUpdateNotificationToRealm,
  deleteNotificationFromRealm,
  addNotificationToRealm,
  addNotificationsToRealm,
  deleteNotificationsFromRealm,
};
