import { ReplyIcon } from '@components';
import MenuOption from '../MenuOption';

import { useReplyDetailsDispatcher } from '../../../../providers';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';

const ReplyMenuOption = ({
  message,
  messageSenderName,
  isCommunityChat,
  onReply,
}: Props) => {
  const { data: verificationState } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });
  const dispatchReply = useReplyDetailsDispatcher();
  const replyMessage = () => {
    if (isCommunityChat && verificationState !== 'VERIFIED') {
      Toast.show({
        type: 'warningToast',
        text1: 'You cannot reply until you verify your profile',
      });
    } else {
      dispatchReply({
        message,
        type: 'setReply',
        senderName: messageSenderName,
      });
    }

    onReply();
  };

  return (
    <MenuOption
      icon={<ReplyIcon color={colors.common.black} size={dimensions[5]} />}
      label="Reply"
      onPress={replyMessage}
    />
  );
};

export default ReplyMenuOption;
