import {
  AIResponseContainer,
  AIResponseLoadingContainer,
} from '../DatingCoachResponseBottomSheet/Components';
import {
  ANIMATION_CONFIGS,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
import { BottomSheetRef, StyledText } from '@components';
import { Dimensions, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { forwardRef, useState } from 'react';

import Backdrop from '@components/oasis/BottomSheet/Backdrop';
import { Bubble } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { ChatAssistantResponse } from '@hooks/chatData/useAIChatAssistantMessagesQuery/types';
import FastImage from 'react-native-fast-image';
import { ReduceMotion } from 'react-native-reanimated';

type Props = {
  chatroomId: string;
  sessionId: string;
  onDismiss: () => void;
  responses?: ChatAssistantResponse[];
  isLoading: boolean;
  profilePicUrl: string;
  onPressAskMore: () => void;
  onRestartAIConversation: () => void;
};

const AIAssistantResponseBottomSheet = forwardRef<BottomSheetRef, Props>(
  (
    {
      chatroomId,
      sessionId,
      responses,
      onDismiss,
      isLoading,
      profilePicUrl,
      onPressAskMore,
      onRestartAIConversation,
    },
    ref
  ) => {
    const {
      animatedHandleHeight,
      animatedSnapPoints,
      animatedContentHeight,
      handleContentLayout,
    } = useBottomSheetDynamicSnapPoints(['CONTENT_HEIGHT']);

    const [currentIndex, setCurrentIndex] = useState(0);

    const animatedProps = {
      contentHeight: animatedContentHeight,
      handleHeight: animatedHandleHeight,
    };
    console.log(responses);
    const aiResponses = responses?.filter((a) => a.sender === 0);
    const humanResponses = responses?.filter((a) => a.sender !== 0) || [];

    const onChangeIndex = (index) => {
      setCurrentIndex(index);
    };

    return (
      <BottomSheetModal
        ref={ref}
        enableDismissOnClose
        enableHandlePanningGesture
        enablePanDownToClose
        snapPoints={animatedSnapPoints}
        style={{ flex: 1 }}
        animationConfigs={{
          ...ANIMATION_CONFIGS,
          reduceMotion: ReduceMotion.Never,
        }}
        backdropComponent={(props) => (
          <Backdrop {...props} opacity={0.4} pressBehaviour={'close'} />
        )}
        handleIndicatorStyle={{
          backgroundColor: colors.primary.blueShadesBlue_9,
          height: dimensions[1.5],
          marginTop: dimensions[2],
          width: dimensions[15],
        }}
        onDismiss={onDismiss}
        {...animatedProps}
        backgroundStyle={{
          backgroundColor: colors.common.white,
        }}
      >
        <BottomSheetView
          style={{
            flex: 1,
          }}
          onLayout={handleContentLayout}
        >
          <View>
            <Bubble
              isSentBySelf
              maxWidth={Dimensions.get('screen').width / 2}
              type="text"
              style={{
                minWidth: 60,
                alignSelf: 'flex-end',
                marginRight: 12,
                marginBottom: 8,
              }}
            >
              <View
                style={{
                  width: '100%',
                  alignSelf: 'flex-end',
                  flexDirection: 'row',
                  gap: 4,
                  alignContent: 'center',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <StyledText
                  variant="c1-m"
                  style={{
                    color: colors.typography.tDisabled,
                  }}
                >
                  You
                </StyledText>
                <FastImage
                  source={{ uri: profilePicUrl }}
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                  }}
                />
              </View>
              <StyledText variant="b2-m">
                {humanResponses.length === 0
                  ? ''
                  : humanResponses[currentIndex].content.text.trim()}
              </StyledText>
            </Bubble>
            {isLoading ? (
              <AIResponseLoadingContainer />
            ) : (
              <AIResponseContainer
                chatroomId={chatroomId}
                responses={aiResponses}
                sessionId={sessionId}
                type={'askAssistant'}
                onChangeIndex={onChangeIndex}
                onPressRefresh={onPressAskMore}
                onPressUse={onDismiss}
                onRestartAIConversation={onRestartAIConversation}
              />
            )}
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

export default AIAssistantResponseBottomSheet;
