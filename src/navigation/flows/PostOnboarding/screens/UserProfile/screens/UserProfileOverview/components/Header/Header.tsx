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
  TopNavIconButton,
} from '@components';
import Avatar from '../Avatar';

import { colors, dimensions } from '@foundation';
import styles from './styles';

import type { Props } from './types';
import type { NavigationProp } from '../../types';
import ProductChip from '../ProductChip';
import { useFetchAvailableItems } from '@hooks';

const EXPANDED_PADDING = dimensions[44];
const COLLAPSED_PADDING = dimensions[5];
const COLLAPSE_OFFSET = EXPANDED_PADDING - COLLAPSED_PADDING;
const Header = ({ scrollOffset }: Props) => {
  const { data } = useFetchAvailableItems();

  const twoXMemes =
    data?.twoXMemes == 1 ? 'Ends today' : `${data?.twoXMemes} days left`;

  const chipsData = useMemo(
    () => [
      {
        id: 0,
        label: `${data?.superlike} left`,
        source: require('@images/user-profile/SuperlikeCircle.webp'),
        groupType: 'SUPERLIKE',
      },
      {
        id: 1,
        label: `${data?.compliment} left`,
        source: require('@images/user-profile/ThunderCircle.webp'),
        groupType: 'COMPLIMENT',
      },
      {
        id: 2,
        groupType: 'TWO_X_MEMES',
        label: twoXMemes,
        source: require('@images/user-profile/2xMeme.webp'),
      },
    ],
    [data?.compliment, data?.superlike, twoXMemes]
  );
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
    navigation.navigate('UserProfileEdit');
  };

  const navigateToSettingsScreen = () => {
    navigation.navigate('Settings');
  };

  const navigateToBookmark = () => {
    navigation.navigate('UserProfileBookmarks');
  };

  const navigateToPricing = (groupType) => {
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: { groupType, isSwipeable: false },
    });
  };
  const renderProductChips = chipsData.map((chip) => (
    <ProductChip
      key={chip.id}
      label={chip.label}
      source={chip.source}
      onPress={() => navigateToPricing(chip.groupType)}
    />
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
            icon={<BackWithShaftIcon size={dimensions[4]} />}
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
                <BookmarkIcon color={colors.blueTypo} size={dimensions[4]} />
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
          gap: 8,
          paddingBottom: 8,
        }}
      >
        {renderProductChips}
      </View>
    </ImageBackground>
  );
};

export default Header;
