export type DBChatroom = {
  chatroomId: string;
  chatroom: string;
  lastMessageTime?: number;
  type: string;
  isArchived: boolean;
  lastMessageDetails?: string;
  isDeleted: boolean;
  isEmpty?: boolean;
};
