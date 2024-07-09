import { AnalyticsManager, EventEnum } from '@managers';
import { FlatList, View } from 'react-native';
import { useAIPromptsQuery, useSendAIBotMessageMutation } from '@hooks';
import { useEffect, useState } from 'react';

import { Chip } from '@components';
import { createTextMessage } from '@utils';

const QuickQuestionList = ({
  botType,
  chatroomId,
  conversationId,
  selfUserId,
}) => {
  const { data: promptsData } = useAIPromptsQuery({});
  const { mutate } = useSendAIBotMessageMutation({});
  const [randomQuestions, setRandomQuestions] = useState([] as string[]);

  useEffect(() => {
    if (randomQuestions.length === 0 && botType)
      setRandomQuestions(
        getRandomPrompts(promptsData?.questions[botType ?? 'roast'], 4)
      );
  }, [botType, promptsData?.questions, randomQuestions.length]);
  const getRandomPrompts = (array, numItems) => {
    // Check if the array has enough elements
    if (array.length < numItems) {
      return [];
    }

    const result = [] as string[];
    const tempArray = [...array];

    for (let i = 0; i < numItems; i++) {
      const randomIndex = Math.floor(Math.random() * tempArray.length);
      result.push(tempArray[randomIndex]);
      tempArray.splice(randomIndex, 1);
    }

    return result;
  };

  const onPressQuestion = (question: string) => {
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
      botType,
      conversationId,
    });
  };
  return (
    <View>
      <FlatList
        horizontal
        data={[...randomQuestions]}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingLeft: 16,
          paddingRight: 20,
        }}
        renderItem={({ item }) => {
          return (
            <View
              style={{
                marginRight: 6,
              }}
            >
              <Chip
                isSelected={false}
                label={item}
                size="md"
                textVariant="c1-m"
                onPress={() => onPressQuestion(item)}
              />
            </View>
          );
        }}
      />
    </View>
  );
};

export default QuickQuestionList;
