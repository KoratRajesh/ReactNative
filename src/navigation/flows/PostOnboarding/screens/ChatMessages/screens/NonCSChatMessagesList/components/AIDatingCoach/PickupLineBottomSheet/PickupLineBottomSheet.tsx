import {
  AIResponseContainer,
  AIResponseLoadingContainer,
} from '../DatingCoachResponseBottomSheet/Components';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  BackWithShaftIcon,
  Chip,
  StyledText,
  TopNavIconButton,
} from '@components';
import { Dimensions, View } from 'react-native';
import {
  useChatAssistantDetailsQuery,
  useGenerateAIFlirtMutation,
} from '@hooks';
import { useEffect, useMemo, useRef, useState } from 'react';

import { FlatList } from 'react-native-gesture-handler';
import { colors } from '@foundation';
import { useFeatureValue } from '@growthbook/growthbook-react';

const PickupLineBottomSheet = ({
  onPressBack,
  responses,
  chatroomId,
  sessionId,
  otherUserId,
  dismissBottomSheet,
}) => {
  const { data: featureData } = useChatAssistantDetailsQuery();
  const [selectedTone, setSelectedTone] = useState(
    featureData ? featureData.pickupLineTones[0].toUpperCase() : 'CHEESY'
  );
  const data = useMemo(() => {
    return responses ? responses[selectedTone] : [];
  }, [responses, selectedTone]);

  const tones = featureData
    ? featureData.pickupLineTones
    : ['Cheesy', 'Playful', 'Bold', 'Humble'];

  const onPressUse = () => {
    dismissBottomSheet();
  };

  const { mutateAsync, isLoading } = useGenerateAIFlirtMutation();
  const variant = useFeatureValue('genie-new-prompt', 'old-prompt');

  useEffect(() => {
    if (!data) {
      mutateAsync({
        chatroomId: chatroomId,
        isRetry: false,
        otherUserId,
        pickupLineTone: selectedTone,
        sessionId: sessionId,
        retryCount: 0,
        variant: variant,
      });
    }
  }, [
    chatroomId,
    data,
    mutateAsync,
    otherUserId,
    selectedTone,
    sessionId,
    variant,
  ]);

  const retryCountMap = useRef(new Map<string, number>());

  const onPressRefresh = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.DatingCoachPopUp,
      eventName: 'Retry Button',
      properties: {
        dating_coach_flow: 'pickup_line',
      },
    });
    retryCountMap.current.set(
      selectedTone,
      (retryCountMap.current.get(selectedTone) || 0) + 1
    );
    mutateAsync({
      chatroomId,
      isRetry: true,
      otherUserId,
      pickupLineTone: selectedTone,
      sessionId,
      retryCount: retryCountMap.current.get(selectedTone) || 0,
      variant: variant,
    });
  };

  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          paddingHorizontal: 20,
          gap: 12,
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <TopNavIconButton icon={<BackWithShaftIcon />} onPress={onPressBack} />
        <StyledText
          variant="h4"
          style={{
            color: colors.typography.vampireBlack,
          }}
        >
          Genie
        </StyledText>
      </View>
      <View
        style={{
          borderColor: colors.divider.dividerWhiteDiv,
          borderWidth: 1.2,
          width: Dimensions.get('screen').width - 40,
          left: 20,
          marginBottom: 24,
          borderRadius: 12,
        }}
      >
        <View
          style={{
            padding: 12,
          }}
        >
          <StyledText
            style={{
              color: colors.primary.yaleBlue,
            }}
          >
            Starting a conversation
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.tDisabled,
              marginTop: 4,
            }}
          >
            with a pickup line
          </StyledText>
        </View>
        <View
          style={{
            height: 1.2,
            width: '100%',
            backgroundColor: colors.divider.dividerBlueDiv,
          }}
        />
        <View
          style={{
            padding: 12,
          }}
        >
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.vampireBlack,
              marginBottom: 8,
            }}
          >
            Select the chat tone:
          </StyledText>
          <FlatList
            horizontal
            data={tones}
            renderItem={({ item }: { item: string }) => {
              return (
                <View
                  style={{
                    marginRight: 8,
                  }}
                >
                  <Chip
                    colorScheme="green"
                    isSelected={item.toUpperCase() === selectedTone}
                    label={item}
                    onPress={() => {
                      AnalyticsManager.logEvent({
                        eventName: 'Select Tone',
                        eventType: EventEnum.DatingCoachPopUp,
                        properties: {
                          tone_selected: item,
                        },
                      });
                      setSelectedTone(item.toUpperCase());
                    }}
                  />
                </View>
              );
            }}
          />
        </View>
      </View>
      {data && !isLoading ? (
        <AIResponseContainer
          chatroomId={chatroomId}
          responses={data}
          sessionId={sessionId}
          type={'pickup'}
          onChangeIndex={() => {}}
          onPressRefresh={onPressRefresh}
          onPressUse={onPressUse}
          onRestartAIConversation={() => {}}
        />
      ) : (
        <AIResponseLoadingContainer />
      )}
    </View>
  );
};

export default PickupLineBottomSheet;
