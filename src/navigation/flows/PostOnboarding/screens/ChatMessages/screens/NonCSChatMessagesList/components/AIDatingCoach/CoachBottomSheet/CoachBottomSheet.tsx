import {
  ANIMATION_CONFIGS,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
import { BotIcon, BottomSheetRef, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';

import Backdrop from '@components/oasis/BottomSheet/Backdrop';
import ChoiceTile from './ChoiceTile/ChoiceTile';
import { ReduceMotion } from 'react-native-reanimated';
import { View } from 'react-native';
import { forwardRef } from 'react';

const CoachBottomSheet = ({
  onPressPickupLineOption,
  onPressAskMeAnything,
}) => {
  return (
    <View
      style={{
        width: '100%',

        alignItems: 'center',

        marginTop: 4,
      }}
    >
      {/* <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <FastImage
          source={require('@images/ai-chat-assistant/genie-girl.webp')}
          style={{
            height: 112,
            aspectRatio: 104 / 112,
          }}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/ai-chat-assistant/genie-bubble.webp')}
          style={{
            height: 86,
            aspectRatio: 214 / 86,
          }}
        />
      </View> */}
      <View
        style={{
          width: '100%',
          alignItems: 'center',
          paddingTop: 8,
          paddingBottom: 20,
          gap: 8,
        }}
      >
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.primary.yaleBlue,
            height: 68,
            aspectRatio: 1,
            borderRadius: borderRadii.full,
          }}
        >
          <BotIcon size={34} />
        </View>
        <StyledText
          variant="h4"
          style={{
            width: '100%',
            textAlign: 'center',
            color: colors.typography.vampireBlack,
            marginVertical: 8,
            paddingLeft: 20,
          }}
        >
          Schmooze AI can help you with
        </StyledText>
        <ChoiceTile
          extraText={'with a pickup line'}
          hasInputOption={false}
          text={'Starting a conversation'}
          onPress={onPressPickupLineOption}
        />
        <ChoiceTile
          hasInputOption
          text={'Anything else'}
          onPress={onPressAskMeAnything}
        />
      </View>
    </View>
  );
};

interface Props {
  onPressAskMeAnything: () => void;
  onPressPickupLineOption: () => void;
  onDismiss: () => void;
}

const CoachBottomSheetWrapper = forwardRef<BottomSheetRef, Props>(
  ({ onPressAskMeAnything, onPressPickupLineOption, onDismiss }, ref) => {
    const {
      animatedHandleHeight,
      animatedSnapPoints,
      animatedContentHeight,
      handleContentLayout,
    } = useBottomSheetDynamicSnapPoints(['CONTENT_HEIGHT']);

    const animatedProps = {
      contentHeight: animatedContentHeight,
      handleHeight: animatedHandleHeight,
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
          backgroundColor: colors.common.white,
          height: dimensions[1.5],
          marginTop: dimensions[2],
          width: dimensions[15],
        }}
        onDismiss={onDismiss}
        {...animatedProps}
        backgroundStyle={{
          backgroundColor: colors.background.arcticBlue,
        }}
      >
        <BottomSheetView
          style={{
            flex: 1,
          }}
          onLayout={handleContentLayout}
        >
          <View
            style={{
              flex: 1,
            }}
          >
            <CoachBottomSheet
              onPressAskMeAnything={onPressAskMeAnything}
              onPressPickupLineOption={onPressPickupLineOption}
            />
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

export default CoachBottomSheetWrapper;
