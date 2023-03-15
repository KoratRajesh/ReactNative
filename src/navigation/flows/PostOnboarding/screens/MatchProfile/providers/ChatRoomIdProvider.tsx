import { createContext, ReactNode, useContext } from 'react';

import type { ChatRoom } from '@types';

interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  children: ReactNode;
}

const ChatRoomIdContext = createContext<ChatRoom['chatRoomId'] | null>(null);

const ChatRoomIdProvider = ({ chatRoomId, children }: Props) => {
  return (
    <ChatRoomIdContext.Provider value={chatRoomId}>
      {children}
    </ChatRoomIdContext.Provider>
  );
};

const useChatRoomId = () => {
  const chatRoomId = useContext(ChatRoomIdContext);
  if (!chatRoomId) {
    throw new Error(
      'useChatRoomId hook can be used only within a ChatRoomIdProvider subtree.'
    );
  }

  return chatRoomId;
};

export default ChatRoomIdProvider;
export { useChatRoomId };
