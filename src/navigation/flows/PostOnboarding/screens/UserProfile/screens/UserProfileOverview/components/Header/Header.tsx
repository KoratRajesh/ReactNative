import { useRef } from 'react';
import {
  ImageBackground,
  LayoutChangeEvent,
  LayoutRectangle,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import {
  BackWithShaftIcon,
  BookmarkIcon,
  PreferenceIcon,
  TopNavIconButton,
} from '@components';
import Avatar from '../Avatar';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';
import type { NavigationProp } from '../../types';

import { AnalyticsManager, EventEnum } from '@managers';
import { useAppAssets } from '@hooks';

const EXPANDED_PADDING = dimensions[44];
const COLLAPSED_PADDING = dimensions[5];
const COLLAPSE_OFFSET = EXPANDED_PADDING - COLLAPSED_PADDING;
const Header = ({ scrollOffset }: Props) => {
  const navigation = useNavigation<NavigationProp>();

  const { data: profile_bg } = useAppAssets({
    select: (data) => data.other.profile_bg,
  });

  const collapseProgress = useDerivedValue(() => {
    return interpolate(
      scrollOffset.value,
      [0, COLLAPSE_OFFSET],
      [0, 1],
      Extrapolation.CLAMP
    );
  });

  const { top } = useSafeAreaInsets();
  const wrapperStyle = useAnimatedStyle(() => {
    return {
      paddingTop: Math.max(top, dimensions[12]),
      paddingBottom: EXPANDED_PADDING,
    };
  });
  const avatarLayoutRef = useRef<LayoutRectangle | null>(null);

  const barLayoutHandler = ({ nativeEvent }: LayoutChangeEvent) => {
    const buttonAvatarGap = dimensions[4];
    const horizontalOffset = nativeEvent.layout.height + buttonAvatarGap;

    avatarLayoutRef.current = {
      height: nativeEvent.layout.height,
      y: 0,
      width: nativeEvent.layout.width,
      x: horizontalOffset,
    };
  };

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToProfileEditScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Edit profile top button',
    });
    navigation.navigate('UserProfileEdit', { incognitoStatus: false });
  };

  const navigateToSettingsScreen = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MyProfileScreen,
    //   eventName: 'Preferences screen',
    // });
    navigation.navigate('Settings', { scrollToPauseAccount: false });
  };

  const navigateToBookmark = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Bookmark button',
    });
    navigation.navigate('UserProfileBookmarks');
  };

  return (
    <ImageBackground
      imageStyle={{ flex: 1 }}
      resizeMode={'cover'}
      source={{ uri: profile_bg }}
    >
      <Animated.View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.row} onLayout={barLayoutHandler}>
          <TopNavIconButton
            size="md"
            icon={
              <BackWithShaftIcon color={colors.blueTypo} size={dimensions[5]} />
            }
            onPress={navigateToPreviousScreen}
          />
          <View style={styles.rightIconsWrapper}>
            <TopNavIconButton
              size="md"
              icon={
                <BookmarkIcon
                  color={colors.blueTypo}
                  size={dimensions[4.5]}
                  strokeWidth={2.4}
                />
              }
              onPress={navigateToBookmark}
            />
            <TopNavIconButton
              size="md"
              icon={
                <PreferenceIcon
                  color={colors.blueTypo}
                  size={dimensions[3.5]}
                />
              }
              onPress={navigateToSettingsScreen}
            />
          </View>
        </View>

        <Avatar
          collapseProgress={collapseProgress}
          onPress={navigateToProfileEditScreen}
        />
      </Animated.View>
      {/* <View
        style={{
          flexDirection: 'row',
          alignSelf: 'center',
          gap: 16,
          paddingBottom: 12,
        }}
      >
        {renderProductChips}
      </View> */}
    </ImageBackground>
  );
};

export default Header;
