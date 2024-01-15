import { BottomSheetRef, Show, StyledText } from '@components';
import Backdrop from '@components/oasis/BottomSheet/Backdrop';
import { colors } from '@foundation';
import {
  BottomSheetModal,
  BottomSheetView,
  useBottomSheetDynamicSnapPoints,
} from '@gorhom/bottom-sheet';
// import { useContactsDiscoveryQuery } from '@hooks';
import { forwardRef } from 'react';
import { Dimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';

const InviteConnectionsBottomSheet = forwardRef<
  BottomSheetRef,
  { onDismiss: () => void; showRewardCard: boolean }
>(({ showRewardCard }, ref) => {
  // const { data } = useContactsDiscoveryQuery({});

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
  const { bottom } = useSafeAreaInsets();
  const bottomSheetContentStyle = {
    flex: 1,
    paddingBottom: bottom,
  };
  return (
    <BottomSheetModal
      ref={ref}
      enablePanDownToClose
      handleIndicatorStyle={styles.handle}
      snapPoints={animatedSnapPoints}
      backgroundStyle={{
        backgroundColor: colors.white,
      }}
      {...animatedProps}
      //   onChange={onChangeIndex}
      backdropComponent={(props) => (
        <Backdrop {...props} opacity={0.6} pressBehaviour={'close'} />
      )}
    >
      <BottomSheetView
        style={bottomSheetContentStyle}
        onLayout={handleContentLayout}
      >
        <View
          style={{
            width: Dimensions.get('screen').width,
            alignContent: 'center',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <StyledText variant="h3">Invite to Schmooze</StyledText>
          <Show when={showRewardCard}>
            <View>
              <StyledText>hello</StyledText>
            </View>
          </Show>
        </View>
      </BottomSheetView>
    </BottomSheetModal>
  );
});

export default InviteConnectionsBottomSheet;
