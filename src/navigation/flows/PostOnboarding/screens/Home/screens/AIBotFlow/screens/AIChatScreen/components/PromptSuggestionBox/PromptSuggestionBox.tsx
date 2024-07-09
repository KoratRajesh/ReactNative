import { Chip, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { useAIPromptsQuery, useSendAIBotMessageMutation } from '@hooks';

import FastImage from 'react-native-fast-image';
import { View } from 'react-native';
import { createTextMessage } from '@utils';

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

  const botMap = {
    cupid: 'How can I make your day better?',
    roast:
      'Ready to get roasted, here are some suggestions, you can ask anything..',
    rant: 'Have something to vent about? I’m here to listen and help you through with care and advice',
  };
  console.log('type', type);

  const renderedOptions = data?.topic_prompts?.[type]?.map((a) => {
    return (
      <Chip
        key={a.topic}
        isDisabled={false}
        isSelected={false}
        label={a.topic}
        size="sm"
        textVariant="c1-m"
        onPress={() => {
          console.log('on press');
          const message = createTextMessage({
            content: a.question,
            senderId: selfUserId,
            type: 'text',
          });
          mutate({
            chatRoomId: chatroomId,
            message,
            botType: type,
            conversationId,
          });
          onSendQuestion();
        }}
      />
    );
  });
  return (
    <View
      style={{
        backgroundColor: colors.common.white,
        borderRadius: 12,
        gap: 12,
        padding: 16,
        alignItems: 'center',
      }}
    >
      <FastImage
        source={{ uri: image }}
        style={{
          height: 80,
          width: 80,
          backgroundColor: colors.common.transparent,
          borderRadius: borderRadii.full,
        }}
      />
      <StyledText variant="h1">{`Hi Ayush!`}</StyledText>
      <StyledText
        variant="b2-m"
        style={{
          textAlign: 'center',
        }}
      >
        {botMap[type]}
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: dimensions[3],
        }}
      >
        {renderedOptions}
      </View>
    </View>
  );
};

export default PromptSuggestionBox;
