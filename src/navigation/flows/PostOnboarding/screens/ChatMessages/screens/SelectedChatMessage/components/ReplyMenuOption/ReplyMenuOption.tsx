import { ReplyIcon } from '@components';
import MenuOption from '../MenuOption';

import { useReplyDetailsDispatcher } from '../../../../providers';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const ReplyMenuOption = ({ message, messageSenderName, onReply }: Props) => {
  const dispatchReply = useReplyDetailsDispatcher();
  const replyMessage = () => {
    dispatchReply({
      message,
      type: 'setReply',
      senderName: messageSenderName,
    });

    onReply();
  };

  return (
    <MenuOption
      label="Reply"
      icon={
        <ReplyIcon
          color={colors._newColors.common.black}
          size={dimensions[5]}
        />
      }
      onPress={replyMessage}
    />
  );
};

export default ReplyMenuOption;
