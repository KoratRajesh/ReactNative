import { AnalyticsManager, EventEnum } from '@managers';
import { Chip, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { convertCamelToSnake, createTextMessage } from '@utils';
import {
  useAIPromptsQuery,
  useSendAIBotMessageMutation,
  useUserDetailsQuery,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';

const PromptSuggestionBox = ({
  type,
  image,
  conversationId,
  chatroomId,
  onSendQuestion,
  selfUserId,
}) => {
  const { data } = useAIPromptsQuery({});
  const { mutate } = useSendAIBotMessageMutation({});
  const { data: userProfile } = useUserDetailsQuery();
  const botMap = {
    cupid: 'How can I make your day better?',
    roast:
      'Ready to get roasted? Here are some suggestions, but you can ask anything..',
    rant: 'Have something to vent about? I’m here to listen and help you through with care and advice',
    sexualWellness: 'Curious? Let’s make sense of it all, simply and openly',
  };

  const renderedOptions = data?.topicPrompts?.[type]?.map((a) => {
    return (
      <Chip
        key={a.topic}
        isDisabled={false}
        isSelected={false}
        label={a.topic}
        size="sm"
        textVariant="c1-m"
        onPress={() => {
          onSendQuestion();
          AnalyticsManager.logEvent({
            eventName: 'Send Prompt',
            eventType: EventEnum.AIChatScreen,
            properties: {
              topic: a.topic,
              botType: type,
            },
          });
          const message = createTextMessage({
            content: a.question,
            senderId: selfUserId,
            type: 'text',
          });
          mutate({
            chatRoomId: chatroomId,
            message,
            botType: convertCamelToSnake(type ?? ''),
            conversationId,
          });
        }}
      />
    );
  });
  return (
    <View
      style={{
        backgroundColor: colors.common.white,
        borderRadius: 20,
        gap: 8,
        paddingHorizontal: 16,
        paddingTop: 20,
        paddingBottom: 24,
        alignItems: 'center',
        borderWidth: 1.2,
        borderColor: colors.divider.dividerWhiteDiv,
      }}
    >
      <View
        style={{
          height: 60,
          width: 60,
          backgroundColor:
            type === 'rant'
              ? colors.common.transparent
              : colors.primary.blueShadesBlue_10,
          borderRadius: 8,
          marginBottom: 12,
        }}
      >
        <FastImage
          source={{ uri: image }}
          style={{
            height: 60,
            width: 60,

            // borderRadius: borderRadii.full,
          }}
        />
      </View>
      <StyledText
        variant="h1"
        style={{
          textAlign: 'center',
        }}
      >{`Hi ${userProfile?.firstName}`}</StyledText>
      <StyledText
        variant="b2-m"
        style={{
          textAlign: 'center',
          color: colors.typography.onyx,
          marginBottom: 20,
        }}
      >
        {botMap[type]}
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: dimensions[3],
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {renderedOptions}
      </View>
    </View>
  );
};

export default PromptSuggestionBox;
