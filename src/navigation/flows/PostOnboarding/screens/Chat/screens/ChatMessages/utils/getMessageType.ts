import type { Message } from '@types';

const getMessageType = (item: Message) => {
  if (item.type !== 'dateStamp' && item.isDeleted) {
    return 'deletedMessage';
  }

  return item.type;
};

export default getMessageType;
