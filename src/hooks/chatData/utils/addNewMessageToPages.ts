import type { DateStampMessage, Message } from '@types';

import { getIsOnSameDay } from '@utils';

type ExchangableMessage = Exclude<Message, DateStampMessage>;

const addNewMessageToPages = (
  newMessage: ExchangableMessage,
  pages: Message[][]
) => {
  if (pages.length === 0 || pages[0].length === 0) {
    return [[newMessage]];
  }
  const latestMessage = pages[0][0];
  const updatedPages = [...pages];

  if (latestMessage.type === 'dateStamp') {
    throw new Error(
      'Invalid pages configuration: First message in first page cannot be a datestamp.'
    );
  }

  // Check if the update (`messageUpdate`) is first message of present day.
  const isOnSameDay = getIsOnSameDay(
    latestMessage.createdAt,
    newMessage.createdAt
  );

  /**
   * Create and include timestamp message in new messages if the update is
   * first message of present day.
   */
  const newMessagesList: Message[] = [newMessage];
  if (!isOnSameDay) {
    newMessagesList.push({
      time: newMessage.createdAt,
      type: 'dateStamp',
    });
  }

  updatedPages[0] = [...newMessagesList, ...updatedPages[0]];

  return updatedPages;
};

export default addNewMessageToPages;
