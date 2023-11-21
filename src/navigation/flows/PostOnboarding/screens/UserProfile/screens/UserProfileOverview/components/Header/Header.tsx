import { useMemo, useRef } from 'react';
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
  Show,
  TopNavIconButton,
} from '@components';
import Avatar from '../Avatar';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';
import type { NavigationProp } from '../../types';
import ProductChip from '../ProductChip';
import { useFetchAvailableItems } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const EXPANDED_PADDING = dimensions[44];
const COLLAPSED_PADDING = dimensions[5];
const COLLAPSE_OFFSET = EXPANDED_PADDING - COLLAPSED_PADDING;
const Header = ({ scrollOffset }: Props) => {
  const { data } = useFetchAvailableItems();

  const navigation = useNavigation<NavigationProp>();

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

  const chipsData = useMemo(() => {
    if (data) {
      const twoXMemes =
        data.itemsAllocated.twoXMemes == 99999
          ? 'Everyday'
          : data.itemsAvailable.twoXMemes == 1
          ? 'Ends today'
          : `${data?.itemsAvailable.twoXMemes} days left`;

      return [
        {
          id: 0,
          label: `${data.itemsAvailable.superlike} left`,
          source: require('@images/user-profile/SuperlikeCircle.webp'),
          groupType: 'SUPERLIKE',
          isVisible: data.itemsAvailable.superlike >= 0,
        },
        {
          id: 1,
          label: `${data.itemsAvailable.compliment} left`,
          source: require('@images/user-profile/ThunderCircle.webp'),
          groupType: 'COMPLIMENT',
          isVisible: data.itemsAvailable.compliment >= 0,
        },
        {
          id: 2,
          groupType: 'TWO_X_MEMES',
          label: twoXMemes,
          source: require('@images/user-profile/2xMeme.webp'),
          isVisible: data.itemsAvailable.twoXMemes > 0,
        },
      ];
    } else {
      return [];
    }
  }, [data]);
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
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Preferences screen',
    });
    navigation.navigate('Settings');
  };

  const navigateToBookmark = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Bookmark button',
    });
    navigation.navigate('UserProfileBookmarks');
  };

  const navigateToPricing = (groupType) => {
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: { groupType, isSwipeable: false },
    });

    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: groupType.toLowerCase(),
      properties: {
        clicked_on: 'Chip',
        groupType,
      },
    });
  };
  const renderProductChips = chipsData.map((chip) => (
    <Show key={chip.id} when={chip.isVisible}>
      <ProductChip
        label={chip.label}
        source={chip.source}
        onPress={() => navigateToPricing(chip.groupType)}
      />
    </Show>
  ));

  return (
    <ImageBackground
      resizeMode={'cover'}
      source={require('@images/UGCFlow/profile-bg.webp')}
      imageStyle={{
        flex: 1,
      }}
    >
      <Animated.View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.row} onLayout={barLayoutHandler}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />

          <Avatar
            collapseProgress={collapseProgress}
            selfRectRef={avatarLayoutRef}
            onPress={navigateToProfileEditScreen}
          />

          <View style={styles.rightIconsWrapper}>
            <TopNavIconButton
              size="md"
              icon={
                <BookmarkIcon
                  color={colors.deepDarkBlue}
                  size={dimensions[4.5]}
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
      </Animated.View>
      <View
        style={{
          flexDirection: 'row',
          alignSelf: 'center',
          gap: 16,
          paddingBottom: 12,
        }}
      >
        {renderProductChips}
      </View>
    </ImageBackground>
  );
};

export default Header;
