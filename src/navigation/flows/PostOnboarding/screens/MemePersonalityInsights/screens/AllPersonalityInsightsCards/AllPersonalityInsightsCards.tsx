import {
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { View } from 'react-native';
import styles from './styles';
import { dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Props } from './types';
import { InsiteLimitSheet } from '../../components';
import { useRef } from 'react';
import { CardRender } from './components';

const AllPersonalityInsightsCards = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: 0,
    paddingTop: Math.max(top, dimensions[12]),
  };
  const insiteLimitSheetRef = useRef<BottomSheetRef>(null);

  const navigateToPreviousScreen = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // insiteLimitSheetRef.current?.present();
    navigation.goBack();
  };

  return (
    <ScreenFrame screenName="Edit profile screen">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <View style={styles.titleWrapper}>
            <TopNavIconButton
              icon={<BackWithShaftIcon size={dimensions[5]} />}
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">My personality</OutlinedText>
          </View>
        </View>
        <View style={styles.innerWrapper}>
          <StyledText style={styles.subtitleWrap}>
            Hold and drag to reorder your insights
          </StyledText>
          <CardRender
            selectedPhotos={new Map()}
            onShuffleImages={() => {
              console.log('onShuffleImages');
            }}
            onTaoAddInsights={() => {
              console.log('onTaoAddInsights');
            }}
            onTapRemoveInsite={() => {
              console.log('onTapRemoveInsite');
            }}
          />
        </View>
      </View>
      <BottomSheet ref={insiteLimitSheetRef}>
        <InsiteLimitSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default AllPersonalityInsightsCards;
