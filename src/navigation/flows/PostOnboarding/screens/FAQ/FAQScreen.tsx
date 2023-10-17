import {
  BackWithShaftIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { ScrollView } from 'react-native-gesture-handler';
import { FaqItem } from './components';
import {
  useCSChatRoomIdQuery,
  useFetchInitData,
  useSendCSMessageMutation,
  useUserDetailsQuery,
} from '@hooks';
import { createTextMessage } from '@utils';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const FAQScreen = ({ navigation }: Props) => {
  const { data: faqList } = useFetchInitData({
    select: (data) => data.faqList,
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
  const { top } = useSafeAreaInsets();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[12]),
  };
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
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.headerWrapper}>
          <TopNavIconButton
            icon={<BackWithShaftIcon color={colors.steelBlue} />}
            onPress={navigateToPrevScreen}
          />
          <OutlinedText>Frequently Asked</OutlinedText>
        </View>
        <ScrollView bounces={false} showsVerticalScrollIndicator={false}>
          <View style={styles.faqWrapper}>
            {faqList?.map((faq, i) => (
              <FaqItem
                key={faq.title}
                faq={faq}
                i={i}
                totalItems={faqList?.length}
              />
            ))}
          </View>
          <View style={styles.extraQuery}>
            <StyledText>You have a different query?</StyledText>
            <BaseButton
              label="Chat with us"
              size="sm"
              onPress={sendCSMEssage}
            />
          </View>
        </ScrollView>
      </View>
    </ScreenFrame>
  );
};

export default FAQScreen;
