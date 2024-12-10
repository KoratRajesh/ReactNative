import { AnalyticsManager, EventEnum } from '@managers';
import {
  BaseButton,
  RefreshIcon,
  ReplyIcon,
  Show,
  StyledText,
} from '@components';
import { Pressable, View } from 'react-native';
import { useEffect, useState } from 'react';

import FastImage from 'react-native-fast-image';
import { QueryKeyGenerator } from '@utils';
import ResponseCountCarousel from '../ResponseCountCarousel';
import { colors } from '@foundation';
import { useChatAssistantDetailsQuery } from '@hooks';
import { useQueryClient } from '@providers';

const AIResponseContainer = ({
  responses,
  onPressUse,
  chatroomId,
  sessionId,
  onPressRefresh,
  onChangeIndex,
  type,
  onRestartAIConversation,
}) => {
  const queryClient = useQueryClient();

  const { data } = useChatAssistantDetailsQuery();

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (responses.length < currentIndex + 1) {
      setCurrentIndex(0);
    }
  }, [currentIndex, responses.length]);

  const onPressCarousel = (direction: 'backward' | 'forward') => {
    if (direction === 'backward') {
      if (currentIndex > 0) {
        setCurrentIndex((prev) => {
          onChangeIndex(prev - 1);
          return prev - 1;
        });
      }
    } else {
      if (currentIndex < responses.length - 1) {
        setCurrentIndex((prev) => {
          onChangeIndex(prev + 1);
          return prev + 1;
        });
      }
    }
  };
  return (
    <View
      style={{
        backgroundColor: colors.background.arcticBlue,

        padding: 20,
        paddingBottom: 40,
        gap: 8,
      }}
    >
      <View
        style={{
          padding: 12,
          gap: 8,
          borderRadius: 16,
          backgroundColor: colors.common.white,
          marginTop: 12,
          marginBottom: 16,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            gap: 4,
          }}
        >
          <FastImage
            source={require('@images/ai-chat-assistant/genie-chat-icon.webp')}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
            }}
          />
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.tDisabled,
            }}
          >
            Genie
          </StyledText>
        </View>

        {responses.length > 0 && currentIndex < responses.length ? (
          <StyledText>
            {responses[currentIndex].content.text.trim().replace(/"/g, '')}
          </StyledText>
        ) : // (
        //   <Carousel
        //     ref={ref}
        //     data={responses}
        //     style={{ height: 200 }}
        //     loop={false}
        //     vertical={false}
        //     width={Dimensions.get('screen').width - 40}
        //     panGestureHandlerProps={{
        //       activeOffsetX: [-10, 10],
        //     }}
        //     renderItem={({ item }) => {
        //       return (
        //         <StyledText>
        //           {item.content.text.trim().replace(/"/g, '')}
        //         </StyledText>
        //       );
        //     }}
        //     // onProgressChange={(_, absoluteProgress) => {
        //     //   progressValue.value = absoluteProgress;
        //     //   if (
        //     //     ref.current &&
        //     //     (absoluteProgress > 0.5 || ref.current?.getCurrentIndex() === 0)
        //     //   ) {
        //     //     setCurrentIndex(ref.current.getCurrentIndex());
        //     //   }
        //     // }}
        //   />
        // )
        null}

        <View
          style={{
            width: '100%',
            height: 1.2,
            backgroundColor: colors.divider.dividerWhiteDiv,
            marginTop: 8,
          }}
        />
        <View
          style={{
            flexDirection: 'row',
            gap: 12,
            alignContent: 'center',
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingTop: 4,
            paddingBottom: 4,
          }}
        >
          {(data?.retryCount ?? 0) + 1 > responses.length ? (
            <Pressable
              style={{
                flexDirection: 'row',
                gap: 8,
              }}
              onPress={onPressRefresh}
            >
              <Show
                when={type === 'pickup'}
                fallback={
                  <Show when={currentIndex === 0}>
                    <ReplyIcon
                      color={colors.primary.yaleBlue}
                      strokeWidth={2}
                    />
                  </Show>
                }
              >
                <RefreshIcon color={colors.primary.yaleBlue} size={20} />
              </Show>
              <StyledText
                style={{
                  color: colors.primary.yaleBlue,
                }}
              >
                {type !== 'pickup'
                  ? currentIndex === 0
                    ? 'Ask more'
                    : ''
                  : 'Retry'}
              </StyledText>
            </Pressable>
          ) : type !== 'pickup' ? (
            <Pressable
              style={{
                flexDirection: 'row',
                gap: 8,
                marginRight: 12,
              }}
              onPress={() => {
                onRestartAIConversation();
                setCurrentIndex(0);
                onChangeIndex(0);
              }}
            >
              <RefreshIcon color={colors.primary.yaleBlue} size={20} />
              <StyledText
                style={{
                  color: colors.primary.yaleBlue,
                }}
              >
                Restart
              </StyledText>
            </Pressable>
          ) : null}
          <BaseButton
            label="Use this"
            size="sm"
            onPress={() => {
              onPressUse();

              if (type === 'pickup') {
                AnalyticsManager.logEvent({
                  eventType: EventEnum.DatingCoachPopUp,
                  eventName: 'Use this',
                  properties: {
                    sessionId,
                    chatroomId,
                    tone: responses[0].pickupLineTone,
                    selectedResponse: responses[currentIndex].content.text
                      .trim()
                      .replace(/"/g, ''),
                    inputCategory: responses[currentIndex].inputCategory,
                    retryCount: responses.length - 1,
                    dating_coach_flow: 'pickup_line',
                  },
                });
                queryClient.setQueryData(
                  QueryKeyGenerator.AIPickupLineLocalData(),
                  () => {
                    return {
                      retryCount: responses.length - 1,
                      inputCategory: responses[currentIndex].inputCategory,
                      pickupLine: responses[currentIndex].content.text
                        .trim()
                        .replace(/"/g, ''),
                      sessionId,
                      tone: responses[currentIndex].pickupLineTone,
                      chatroomId,
                    };
                  }
                );
              } else {
                AnalyticsManager.logEvent({
                  eventType: EventEnum.DatingCoachPopUp,
                  eventName: 'Use this',
                  properties: {
                    sessionId,
                    chatroomId,

                    selectedResponse: responses[currentIndex].content.text
                      .trim()
                      .replace(/"/g, ''),
                    dating_coach_flow: 'ask_me_anything',
                  },
                });
              }
              setTimeout(() => {
                queryClient.setQueryData(
                  QueryKeyGenerator.PopulateChatInput(),
                  () => {
                    return {
                      text: responses[currentIndex].content.text
                        .trim()
                        .replace(/"/g, ''),
                    };
                  }
                );
              }, 1000);
            }}
          />
        </View>
      </View>
      <Show when={responses.length > 1}>
        <ResponseCountCarousel
          currentIndex={currentIndex}
          totalCount={responses.length}
          onPress={onPressCarousel}
        />
      </Show>
    </View>
  );
};

export default AIResponseContainer;
