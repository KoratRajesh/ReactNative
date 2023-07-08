// import Realm from 'realm';

// export interface Media extends Realm.Dictionary {
//   url: string;
//   type: string;
//   caption: string;
//   isDeleted: boolean;
//   mediaId: string;
// }

// export interface Content extends Realm.Dictionary {
//   media?: Media;
//   text?: string;
// }

// export interface MessageMeta extends Realm.Dictionary {

// }

// class Message extends Realm.Object<Message> {
//   content?: Content;
//   meta?:MessageMeta;
//   static schema: Realm.ObjectSchema = {
//     name: 'Message',
//     primaryKey: 'chatroomId',
//     properties: {
//       chatroomId: 'string',
//       content: 'Content?',
//       isDeleted: 'boolean',
//       createdAt: 'number',
//       updatedAt: 'number',
//       sender: 'number',
//       messageId: 'string',
//       type: 'string',

//     },
//   };
// }

// export default Message;
