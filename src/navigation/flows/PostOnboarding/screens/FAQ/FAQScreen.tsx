import {
  BackWithShaftIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Platform, UIManager, View } from 'react-native';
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

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const data = [
  {
    title: 'How does Schmooze work?',
    body: `You swipe on funny content - right if you find it funny, left if you don’t. You will see profile recommendations based on your meme taste.\n\nSchmooze them if you like their vibe and Snooze if you don’t. It’s a match if you both Schmooze and you can chat with them.`,
  },
  {
    title: 'How do I increase my chances of getting likes and matches?',
    body: `    • Firstly, jazz up your profile to show off your interests and photos where your face is clearly visible.\n    • Use a profile picture that shows off your best side, pick a good prompt and write a quirky answer or make your Bio a little more interesting.\n    • Verifying your photos helps with credibility and increases your chance of getting Schmoozed.\n\nIf you really like someone, you can SuperVibe them or you can then give them an interesting compliment that would be a good conversation starter with your potential match. We see that compliments truly increase the success rate of matches.\n\nAnd do keep swiping memes regularly so that more people see your profile and get to Schmooze you :)`,
  },
  {
    title: 'My matches are not responding. What can I do?',
    body: `We send them a notification for every chat message you send. So try sending them some funny memes, that usually gets a response from most people!`,
  },
  {
    title: 'How can I upload video memes?',
    body: `Only our featured creators can upload memes. If you keep uploading good memes that users are liking and right swiping, we can make you a featured creator too!`,
  },
  {
    title: 'How can I add my friends to Schmooze DMs?',
    body: `You can send them an invite to join Schmooze - either from the Friends section in the chat screen, from your Profile screen, or from the Settings Screen.\n\nA chatroom will be created once they join Schmooze using your referral link and you can DM them.\n\nIf you friend is already on Schmooze and didn’t join through your invite, you cannot DM them yet. This feature is in the works and you will get an update from us once it’s live!`,
  },
];

const FAQScreen = ({ navigation }: Props) => {
  const { data: chatRoomId } = useCSChatRoomIdQuery();
  const navigateToCSChat = () => {
    navigation.navigate('ChatMessages', { screen: 'CSChatMessagesList' });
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
          />
          <OutlinedText>Frequently Asked</OutlinedText>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.faqWrapper}>
            {data.map((faq, i) => (
              <FaqItem
                key={faq.title}
                faq={faq}
                i={i}
                totalItems={data.length}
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
