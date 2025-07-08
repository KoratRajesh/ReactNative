import { Animated, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  BackWithShaftIcon,
  BookmarkIcon,
  PreferenceIcon,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import type { NavigationProp } from '../../types';

import { AnalyticsManager, EventEnum } from '@managers';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import { Props } from './types';

const Header = ({ opacity, introShown }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
    paddingBottom: dimensions[3],
  };

  const navigation = useNavigation<NavigationProp>();
  const navigateToPreviousScreen = () => {
    if (!introShown) return;
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToSettingsScreen = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MyProfileScreen,
    //   eventName: 'Preferences screen',
    // });
    if (!introShown) return;
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MATCH_PREFERENCE,
    });
  };

  const navigateToBookmark = () => {
    if (!introShown) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Bookmark button',
    });
    navigation.navigate('UserProfileBookmarks');
  };
  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <Animated.View style={[styles.colorBgView, { opacity }]} />
      <View style={styles.insideWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[5]} />}
          size="md"
          onPress={navigateToPreviousScreen}
        />
        <View style={styles.rightIconsWrapper}>
          <TopNavIconButton
            size="md"
            icon={
              <BookmarkIcon
                color={colors.primary.yaleBlue}
                size={dimensions[5]}
                strokeWidth={2.4}
              />
            }
            onPress={navigateToBookmark}
          />
          <TopNavIconButton
            size="md"
            icon={
              <PreferenceIcon
                color={colors.primary.yaleBlue}
                size={dimensions[5]}
              />
            }
            onPress={navigateToSettingsScreen}
          />
        </View>
      </View>
    </View>
  );
};

export default Header;
