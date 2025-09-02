import { CopyIcon, ReplyIcon } from '@components';
import MenuOption from '../MenuOption';

import { useReplyDetailsDispatcher } from '../../../../providers';

import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useUserDetailsQuery } from '@hooks';
import Toast from 'react-native-toast-message';
import { View } from 'react-native';

const ReplyMenuOption = ({
  message,
  messageSenderName,
  isCommunityChat,
  onReply,
  onCopy,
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

  if(onCopy){
    return (
      <View style={{flexDirection:"row",gap:dimensions[2],alignItems:"center",justifyContent:"space-evenly"}}>
      <MenuOption
        icon={<View style={{marginRight:dimensions[2]}}><ReplyIcon color={colors.primary.yaleBlue} size={dimensions[5]} strokeWidth={1.4} /></View>}
        iconPosition='left'
        label="Reply"
        onPress={replyMessage}
      />
      <View style={{width:2,backgroundColor:colors.divider.dividerWhiteDiv,height:"60%"}}/>
       {!!onCopy && <MenuOption
          icon={<View style={{marginRight:dimensions[2]}}><CopyIcon color={colors.primary.yaleBlue} size={dimensions[5]} /></View>}
          iconPosition='left'
          label="Copy"
          onPress={onCopy}
        />}
      </View>
    );
  }
  return       <MenuOption
  icon={<ReplyIcon color={colors.common.black} size={dimensions[5]} />}
  label="Reply"
  onPress={replyMessage}
/>
};

export default ReplyMenuOption;




