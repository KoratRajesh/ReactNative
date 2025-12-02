import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';

const MatchLocationScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[12], top),
  };

  //   useEffect(() => {
  //     AnalyticsManager.logEvent({
  //       eventType: EventEnum.MatchFeedback,
  //       eventName: 'profile preview',
  //     });
  //   }, []);

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    // <BottomSheetProvider>
    //   <ScreenFrame screenName="Match Location screen">
    //     {/* <View style={[styles.wrapper, wrapperStyle]}></View> */}
    //   </ScreenFrame>
    // </BottomSheetProvider>
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerRow}>
          <View style={styles.titleAlign}>
            <TopNavIconButton
              icon={<BackWithShaftIcon size={dimensions[5]} />}
              size="md"
              onPress={navigateToPrevScreen}
            />
            <OutlinedText variant="h2-pro">Preferences</OutlinedText>
          </View>
        </View>
        <View />
      </View>
    </ScreenFrame>
  );
};

export default MatchLocationScreen;
