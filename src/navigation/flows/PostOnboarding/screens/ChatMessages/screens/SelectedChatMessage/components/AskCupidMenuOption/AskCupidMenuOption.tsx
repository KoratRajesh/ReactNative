import { MagicWandIcon } from '@components';
import MenuOption from '../MenuOption';
import { useReplyDetailsDispatcher } from '../../../../providers';

const AskCupidMenuOption = ({ onPressReply, message, messageSenderName }) => {
  const dispatchReply = useReplyDetailsDispatcher();
  const replyMessage = () => {
    dispatchReply({
      message,
      type: 'setReply',
      senderName: messageSenderName,
    });

    onPressReply();
  };
  return (
    <MenuOption icon={<MagicWandIcon />} label="Reply" onPress={replyMessage} />
  );
};

export default AskCupidMenuOption;
