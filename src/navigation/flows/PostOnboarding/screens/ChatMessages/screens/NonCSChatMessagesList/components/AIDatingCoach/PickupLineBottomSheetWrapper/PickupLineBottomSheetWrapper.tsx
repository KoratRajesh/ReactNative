import {
  ANIMATION_CONFIGS,
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
import { colors, dimensions } from '@foundation';

import Backdrop from '@components/oasis/BottomSheet/Backdrop';
import { BottomSheetRef } from '@components';
import PickupLineBottomSheet from '../PickupLineBottomSheet';
import { ReduceMotion } from 'react-native-reanimated';
import { View } from 'react-native';
import { forwardRef } from 'react';

export type Props = {
  onPressPickupLineBottomSheetBack: () => void;
};

const PickupLineBottomSheetWrapper = forwardRef<BottomSheetRef, Props>(
  ({ onPressPickupLineBottomSheetBack }, ref) => {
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
          backgroundColor: colors.primary.blueShadesBlue_9,
          height: dimensions[1.5],
          marginTop: dimensions[2],
          width: dimensions[15],
        }}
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
          <View
            style={{
              flex: 1,
            }}
          >
            <PickupLineBottomSheet
              responses={[
                `So your love language is playlists and holding hands? I guess we’re about to create a soundtrack for our 'Chai and Chill' adventure on the hills!`,
              ]}
              onPressBack={onPressPickupLineBottomSheetBack}
            />
          </View>
        </BottomSheetView>
      </BottomSheetModal>
    );
  }
);

export default PickupLineBottomSheetWrapper;
