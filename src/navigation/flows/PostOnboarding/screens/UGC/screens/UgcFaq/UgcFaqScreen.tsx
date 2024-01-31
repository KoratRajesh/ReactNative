import {
  useCSChatRoomIdQuery,
  useFetchInitData,
  useSendCSMessageMutation,
  useUserDetailsQuery,
} from '@hooks';
import { createTextMessage } from '@utils';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { FaqWrapper } from '@navigation/flows/PostOnboarding/components';

const FAQScreen = ({ navigation }: Props) => {
  const { data: faqList } = useFetchInitData({
    select: (data) => data.allUgcRelatedConfigs.faqList ?? [],
  });
  const { data: chatRoomId } = useCSChatRoomIdQuery();
  const navigateToCSChat = () => {
    navigation.navigate('ChatMessages', { screen: 'CSChatMessagesList' });
  };
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const logEvents = (eventName: string) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.FaqScreen,
      eventName,
    });
  };
  const { data: customerSupportDefaultMessages } = useFetchInitData({
    select: (data) => data.customerSupportDefaultMessages,
  });
  const { mutate } = useSendCSMessageMutation({
    onMutate: () => navigateToCSChat(),
  });

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const sendCSMEssage = () => {
    mutate({
      chatRoomId: chatRoomId ?? '',
      sentFrom: 'FAQ',
      message: createTextMessage({
        content: customerSupportDefaultMessages?.queryMessage ?? '',
        senderId: userId ?? 0,
        type: 'text',
      }),
    });
    logEvents('Chat with us button');
  };

  return (
    <FaqWrapper
      faqList={faqList ?? []}
      navigateToPrevScreen={navigateToPrevScreen}
      screen="ugc"
      sendCSMEssage={sendCSMEssage}
    />
  );
};

export default FAQScreen;
