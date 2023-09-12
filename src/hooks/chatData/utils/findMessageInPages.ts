import type { Message } from '@types';

const findMessageInPages = (messageId: string, pages: Message[][]) => {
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

      if (
        !!message &&
        message.type !== 'dateStamp' &&
        message.messageId === messageId
      ) {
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

export default findMessageInPages;
