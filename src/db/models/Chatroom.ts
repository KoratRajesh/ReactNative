// import Realm from 'realm';

// export interface User extends Realm.Dictionary {
//   userId: number;
//   name: string;
//   profilePicUrl: string;
// }

// class Chatroom extends Realm.Object<Chatroom> {
//   users!: User[];

//   static schema = {
//     name: 'Chatroom',
//     primaryKey: 'chatroomId',
//     properties: {
//       chatroomId: 'string',
//       createdAt: 'number',
//       activatedOn: 'number',
//       isEmpty: 'bool',
//       isActive: 'bool',
//       lastMessageDetails: 'Message?',
//       userIds: 'number[]',
//       updatedAt: 'number',
//       users: '{}[]',
//       archived: 'number[]?',
//       type: 'string',
//       not_show_golden_match: 'number[]?',
//     },
//   };
// }

// export default Chatroom;
