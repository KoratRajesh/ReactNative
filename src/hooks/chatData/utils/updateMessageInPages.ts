import findMessageInPages from './findMessageInPages';

import type { DateStampMessage, Message } from '@types';
import addNewMessageToPages from './addNewMessageToPages';

type UpdatableMessage = Exclude<Message, DateStampMessage>;

const updateMessageInPages = (
  updatedMessage: UpdatableMessage,
  pages: Message[][]
) => {
  const updatedPages = [...pages];
  const { messageIndex, pageIndex } = findMessageInPages(
    updatedMessage.messageId,
    updatedPages
  );

  // Send the same pages array in case message isn't found.
  if (messageIndex === -1 && pageIndex === -1) {
    const updatedPages = addNewMessageToPages(updatedMessage, pages);
    return updatedPages;
  }

  updatedPages[pageIndex] = [...updatedPages[pageIndex]];
  updatedPages[pageIndex][messageIndex] = updatedMessage;

  return updatedPages;
};

export default updateMessageInPages;
