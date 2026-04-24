import {
  ANIMATION_CONFIGS,
  BottomSheetModal,
  BottomSheetView,
} from '@gorhom/bottom-sheet';
import { colors, dimensions } from '@foundation';

import Backdrop from '@components/oasis/BottomSheet/Backdrop';
import { BottomSheetRef } from '@components';
import PickupLineBottomSheet from '../PickupLineBottomSheet';
import { ReduceMotion } from 'react-native-reanimated';
import { View } from 'react-native';
import { forwardRef } from 'react';
import { useChatroomAIFlirtDataQuery } from '@hooks';

export type Props = {
  onPressPickupLineBottomSheetBack: () => void;
  chatroomId: string;
  sessionId: string;
  otherUserId: number;
  dismissBottomSheet: () => void;
  onDismiss: () => void;
};

const PickupLineBottomSheetWrapper = forwardRef<BottomSheetRef, Props>(
  (
    {
      onPressPickupLineBottomSheetBack,
      chatroomId,
      sessionId,
      otherUserId,
      dismissBottomSheet,
      onDismiss,
    },
    ref
  ) => {
    const { data: flirtData } = useChatroomAIFlirtDataQuery({
      chatroomId: chatroomId,
      sessionId: sessionId,
    });

    return (
      <BottomSheetModal
        ref={ref}
        enableDismissOnClose
        enableDynamicSizing
        enableHandlePanningGesture
        enablePanDownToClose
        style={{ flex: 1 }}
        animationConfigs={{
          ...ANIMATION_CONFIGS,
          reduceMotion: ReduceMotion.Never,
        }}
        backdropComponent={(props) => (
          <Backdrop {...props} opacity={0.4} pressBehaviour={'close'} />
        )}
        backgroundStyle={{
          backgroundColor: colors.common.white,
        }}
        handleIndicatorStyle={{
          backgroundColor: colors.primary.blueShadesBlue_9,
          height: dimensions[1.5],
          marginTop: dimensions[2],
          width: dimensions[15],
        }}
        onDismiss={onDismiss}
      >
        <BottomSheetView
          style={{
            flex: 1,
          }}
        >
          <View
            style={{
              flex: 1,
            }}
          >
            <PickupLineBottomSheet
              chatroomId={chatroomId}
              dismissBottomSheet={dismissBottomSheet}
              otherUserId={otherUserId}
              responses={flirtData}
              sessionId={sessionId}
              onPressBack={onPressPickupLineBottomSheetBack}
            />
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

export default PickupLineBottomSheetWrapper;
