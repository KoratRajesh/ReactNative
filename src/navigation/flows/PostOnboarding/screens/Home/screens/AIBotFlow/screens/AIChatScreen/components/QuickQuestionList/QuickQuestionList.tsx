import { AnalyticsManager, EventEnum } from '@managers';
import { Chip, ShuffleIcon, TopNavIconButton } from '@components';
import { FlatList, View } from 'react-native';
import { convertCamelToSnake, createTextMessage } from '@utils';
import { useAIPromptsQuery, useSendAIBotMessageMutation } from '@hooks';
import { useMemo, useState } from 'react';

import styles from './styles';

const extraChip = 'Use your brain!!🤌🏻';

const QuickQuestionList = ({
  botType,
  chatroomId,
  conversationId,
  selfUserId,
  manuallyFocusInput,
  onSendQuestion,
  onMessageSent,
}) => {
  const { data: promptsData } = useAIPromptsQuery({});
  const { mutate } = useSendAIBotMessageMutation({
    onSettled: onMessageSent,
  });

  const [index, setIndex] = useState(0);
  const questions = useMemo(() => {
    return promptsData?.questions[botType ?? 'roast'] || [];
  }, [botType, promptsData?.questions]);

  const shuffleItems = () => {
    AnalyticsManager.logEvent({
      eventName: 'Shuffle button',
      eventType: EventEnum.AIChatScreen,
      properties: {
        botType,
      },
    });
    setIndex((prevIndex) => (prevIndex + 4) % questions.length);
  };

  const shuffledItems = useMemo(() => {
    return questions.slice(index, index + 4);
  }, [index, questions]);

  const onPressQuestion = (question: string) => {
    onSendQuestion();
    AnalyticsManager.logEvent({
      eventName: 'Send Quick Question',
      eventType: EventEnum.AIChatScreen,
      properties: {
        question,
        botType,
      },
    });
    const message = createTextMessage({
      content: question,
      senderId: selfUserId,
      type: 'text',
    });
    mutate({
      chatRoomId: chatroomId,
      message,
      botType: convertCamelToSnake(botType ?? ''),
      conversationId,
    });
  };

  const renderedItem = ({ item }) => {
    const isExtraChip = item === extraChip;
    return (
      <View style={{ marginRight: 6 }}>
        <Chip
          colorScheme={isExtraChip ? 'yaleBlue' : 'blue'}
          isSelected={isExtraChip}
          label={item}
          size="md"
          textVariant="c1-m"
          onPress={
            isExtraChip ? manuallyFocusInput : () => onPressQuestion(item)
          }
        />
      </View>
    );
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        marginLeft: 20,
        alignItems: 'center',
        marginVertical: 12,
      }}
    >
      <View style={{ paddingRight: 8 }}>
        <TopNavIconButton
          icon={<ShuffleIcon />}
          size="md"
          onPress={shuffleItems}
        />
      </View>
      <FlatList
        horizontal
        contentContainerStyle={styles.list}
        data={[...shuffledItems, extraChip]}
        renderItem={renderedItem}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
};

export default QuickQuestionList;

{
  /**/
}
