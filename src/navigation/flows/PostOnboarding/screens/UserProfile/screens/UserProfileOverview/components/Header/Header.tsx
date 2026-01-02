import {
  BackWithShaftIcon,
  BookmarkIcon,
  PreferenceIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useNavigation } from '@react-navigation/native';
import { Animated, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { NavigationProp } from '../../types';
import styles from './styles';

import ModalWrapper from '@components/oasis/ModalWrapper';
import Tip from '@components/oasis/Tooltip/Tip';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { PreferenceTypes } from '@navigation/flows/PostOnboarding/screens/Preferences/types';
import { useCallback, useEffect, useState } from 'react';
import { Props } from './types';

const Header = ({ opacity }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data: config } = useFetchInitData();
  const { mutate: initData } = useInitDataMutation();

  const bookmarkIntroShown =
    !!config?.userAppConfig?.bookmarkIntro?.introModalShown;
  const bookmarkTooltipShown =
    !!config?.userAppConfig?.bookmarkIntro?.tooltipShown;
  const [showBookmarkTooltip, setShowBookmarkTooltip] = useState(false);

  useEffect(() => {
    if (bookmarkIntroShown && !bookmarkTooltipShown) {
      setTimeout(() => {
        setShowBookmarkTooltip(true);
      }, 100);
    }
  }, [bookmarkIntroShown, bookmarkTooltipShown]);

  const updateBookmarkIntroStatus = useCallback(() => {
    if (!bookmarkTooltipShown) {
      setTimeout(() => {
        initData({
          bookmarkIntro: {
            introModalShown: true,
            tooltipShown: true,
          },
        });
      }, 300);
    }
  }, [bookmarkTooltipShown, initData]);

  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
    paddingBottom: dimensions[3],
  };

  const navigation = useNavigation<NavigationProp>();
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const onTapIntroBookmark = useCallback(
    (openBookmark: boolean) => {
      setShowBookmarkTooltip(false);
      if (openBookmark) navigation.navigate('UserProfileBookmarks');
      updateBookmarkIntroStatus();
    },
    [navigation, updateBookmarkIntroStatus]
  );

  const navigateToSettingsScreen = () => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MyProfileScreen,
    //   eventName: 'Preferences screen',
    // });
    navigation.navigate('Preferences', {
      preference: PreferenceTypes.MATCH_PREFERENCE,
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.Preferences,
      eventName: 'Preferences screen',
      properties: {
        screen: 'profile_landing_screen',
      },
    });
  };

  const navigateToBookmark = () => {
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
            hitSlop={{
              top: dimensions[2],
              bottom: dimensions[2],
              left: dimensions[2],
              right: dimensions[2],
            }}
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
            hitSlop={{
              top: dimensions[2],
              bottom: dimensions[2],
              left: dimensions[2],
              right: dimensions[2],
            }}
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
      <ModalWrapper
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showBookmarkTooltip}
      >
        <Pressable
          style={styles.bgWrapper}
          onPress={() => onTapIntroBookmark(false)}
        />
        <View style={styles.screenWrap}>
          <View style={styles.bookmarkIconWrap}>
            <TopNavIconButton
              size="md"
              icon={
                <BookmarkIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[5]}
                  strokeWidth={2.4}
                />
              }
              onPress={() => onTapIntroBookmark(true)}
            />
          </View>
          <View>
            <View style={styles.tipWrapper}>
              <Tip
                color={colors.greenShades.gShadesGreen_10}
                size={dimensions[2]}
                tipPosition="up"
              />
            </View>
            <View style={styles.bookmarkInfoWrap}>
              <StyledText variant="b2-m">
                All bookmarked memes saved here
              </StyledText>
            </View>
          </View>
        </View>
      </ModalWrapper>
    </View>
  );
};

export default Header;
