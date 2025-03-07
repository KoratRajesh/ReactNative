import {
  useCSChatRoomIdQuery,
  useFetchInitData,
  useFetchUgcProfile,
  useSendCSMessageMutation,
  useUserDetailsQuery,
} from '@hooks';
import { createTextMessage } from '@utils';
import type { Props } from './types';

import { FaqWrapper } from '@navigation/flows/PostOnboarding/components';

const FAQScreen = ({ navigation }: Props) => {
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });
  const isFeaturedCreator = ugcProfile?.type === 'UGC_FEATURED_CREATOR';
  const { data: faqList } = useFetchInitData({
    select: (data) => data.allUgcRelatedConfigs.faqList ?? [],
  });
  const filteredFaqs = faqList?.filter((faq) =>
    faq.visibleFor.includes(
      isFeaturedCreator ? 'FEATURED_CREATOR' : 'NORMAL_CREATOR'
    )
  );
  const { data: chatRoomId } = useCSChatRoomIdQuery();
  const navigateToCSChat = () => {
    navigation.navigate('CustomerSupport', { screen: 'CsFaq' });
  };
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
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
    // logEvents('Chat with us button');
  };

  return (
    <FaqWrapper
      faqList={filteredFaqs ?? []}
      navigateToPrevScreen={navigateToPrevScreen}
      screen="ugc"
      sendCSMEssage={sendCSMEssage}
    />
  );
};

export default FAQScreen;
