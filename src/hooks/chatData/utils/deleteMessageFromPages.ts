import findMessageInPages from './findMessageInPages';

import type { Message } from '@types';

const deleteMessageFromPages = (messageId: string, pages: Message[][]) => {
  const updatedPages = [...pages];
  const deletedMessages: Message[] = [];

  // Find indices of the deleted message in cache.
  const { messageIndex, pageIndex } = findMessageInPages(messageId, pages);

  /**
   * Ignore and don't update cache if the indices aren't found (message might
   * be deleted in a page/batch not loaded in the query cache).
   */
  if (pageIndex === -1 && messageIndex === -1) {
    return {
      pages,
      deletedMessages,
    };
  }

  // Delete message.
  updatedPages[pageIndex] = updatedPages[pageIndex].filter((message) => {
    if (!!message && message.type !== 'dateStamp') {
      const isDeletedMessage = message.messageId === messageId;
      if (isDeletedMessage) {
        deletedMessages.push(message);
      }

      return !isDeletedMessage;
    }

    return true;
  });

  /**
   * Delete timestamp message (if exists before deleted message) in cases
   * wherever applicable.
   */
  let prevMessagePageIndex = -1;
  let prevMessageIndex = -1;
  if (
    messageIndex === updatedPages[pageIndex].length - 1 &&
    pageIndex < updatedPages.length - 1
  ) {
    prevMessageIndex = 0;
    prevMessagePageIndex = pageIndex + 1;
  } else if (messageIndex < updatedPages[pageIndex].length - 1) {
    prevMessageIndex = messageIndex;
    prevMessagePageIndex = pageIndex;
  }

  if (prevMessageIndex !== -1 && prevMessagePageIndex !== -1) {
    const prevMessage = updatedPages[prevMessagePageIndex][prevMessageIndex];

    if (messageIndex === 0 && pageIndex === 0) {
      /**
       * If the updated/deleted message is topmost message and previous
       * message is timestamp, delete the previous message.
       */
      if (prevMessage?.type === 'dateStamp') {
        updatedPages[prevMessagePageIndex] = updatedPages[
          prevMessagePageIndex
        ].filter((message, index) => {
          const isDeletedTimestamp = index === prevMessageIndex;
          if (isDeletedTimestamp) {
            deletedMessages.push(message);
          }

          return !isDeletedTimestamp;
        });
      }
    } else {
      /**
       * Delete message before the updated/deleted one if both previous and
       * next messages are timestamps.
       */
      let nextMessagePageIndex = -1;
      let nextMessageIndex = -1;
      if (messageIndex === 0 && pageIndex > 0) {
        nextMessageIndex = updatedPages[pageIndex - 1].length - 1;
        nextMessagePageIndex = pageIndex - 1;
      } else if (messageIndex > 0) {
        nextMessageIndex = messageIndex - 1;
        nextMessagePageIndex = pageIndex;
      }

      if (nextMessageIndex !== -1 && nextMessagePageIndex !== -1) {
        const nextMessage =
          updatedPages[nextMessagePageIndex][nextMessageIndex];

        if (
          prevMessage?.type === 'dateStamp' &&
          nextMessage?.type === 'dateStamp'
        ) {
          updatedPages[prevMessagePageIndex] = updatedPages[
            prevMessagePageIndex
          ].filter((message, index) => {
            const isDeletedTimestamp = index === prevMessageIndex;
            if (isDeletedTimestamp) {
              deletedMessages.push(message);
            }

            return !isDeletedTimestamp;
          });
        }
      }
    }
  }

  return {
    deletedMessages,
    pages: updatedPages,
  };
};

export default deleteMessageFromPages;
