import { NotificationCenterItem } from '../useNotificationCenterQuery';

const deleteNotificationFromPages = (
  notificationId: string,
  pages: NotificationCenterItem[][]
) => {
  const updatedPages = [...pages];
  const deletedMessages: NotificationCenterItem[] = [];

  // Find indices of the deleted message in cache.
  const { messageIndex, pageIndex } = findNotificationInPages(
    notificationId,
    pages
  );

  if (pageIndex === -1 && messageIndex === -1) {
    return {
      pages,
      deletedMessages,
    };
  }

  updatedPages[pageIndex] = updatedPages[pageIndex].filter((message) => {
    if (message) {
      const isDeletedMessage = message.notificationId === notificationId;
      if (isDeletedMessage) {
        deletedMessages.push(message);
      }

      return !isDeletedMessage;
    }

    return true;
  });

  return {
    deletedMessages,
    pages: updatedPages,
  };
};

const findNotificationInPages = (
  notificationId: string,
  pages: NotificationCenterItem[][]
) => {
  let pageIndex = -1;
  let messageIndex = -1;

  outerLoop: for (
    let currPageIndex = 0;
    currPageIndex < pages.length;
    currPageIndex++
  ) {
    const page = pages[currPageIndex];

    for (let index = 0; index < page.length; index++) {
      const message = page[index];

      if (!!message && message.notificationId === notificationId) {
        pageIndex = currPageIndex;
        messageIndex = index;
        break outerLoop;
      }
    }
  }

  return {
    messageIndex,
    pageIndex,
  };
};

const updateNotificationInPages = (
  updatedNotification: NotificationCenterItem,
  pages: NotificationCenterItem[][]
) => {
  const updatedPages = [...pages];
  const { messageIndex, pageIndex } = findNotificationInPages(
    updatedNotification.notificationId,
    updatedPages
  );

  // Send the same pages array in case message isn't found.
  if (messageIndex === -1 && pageIndex === -1) {
    const updatedPages = addNewNotificationToPages(updatedNotification, pages);
    return updatedPages;
  }

  updatedPages[pageIndex] = [...updatedPages[pageIndex]];
  updatedPages[pageIndex][messageIndex] = updatedNotification;

  return updatedPages;
};

const addNewNotificationToPages = (
  newNotification: NotificationCenterItem,
  pages: NotificationCenterItem[][]
) => {
  if (pages.length === 0 || pages[0].length === 0) {
    return [[newNotification]];
  }
  const latestNotification = pages[0][0];
  const updatedPages = [...pages];

  /**
   * Create and include timestamp message in new messages if the update is
   * first message of present day.
   */
  const newMessagesList: NotificationCenterItem[] = [latestNotification];

  updatedPages[0] = [...newMessagesList, ...updatedPages[0]];

  return updatedPages;
};

export {
  deleteNotificationFromPages,
  findNotificationInPages,
  addNewNotificationToPages,
  updateNotificationInPages,
};
