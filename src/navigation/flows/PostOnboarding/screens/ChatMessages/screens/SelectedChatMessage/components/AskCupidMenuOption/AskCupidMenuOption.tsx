import { useReplyDetailsDispatcher } from '../../../../providers';
import MenuOption from '../MenuOption';
import { MagicWandIcon } from '@components';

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
    <MenuOption
      icon={<MagicWandIcon />}
      label="Ask Cupid"
      onPress={replyMessage}
    />
  );
};

export default AskCupidMenuOption;
