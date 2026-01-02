import { ForwardIcon, StyledText } from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Animated as RNAnimated, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import type { NavigationProp } from '../../types';
import styles from './styles';

const BookmarkPopupView = ({
  isVisible,
  onHide,
}: {
  isVisible: boolean;
  onHide: () => void;
}) => {
  const scale = useRef(new RNAnimated.Value(0)).current;
  const [showBookmarkIntro, setShowBookmarkIntro] = useState(false);
  const rafRef = useRef<number | null>(null);
  const navigation = useNavigation<NavigationProp>();

  const { data: config } = useFetchInitData();
  const { mutate: initData } = useInitDataMutation();

  const bookmarkIntroShown =
    config?.userAppConfig?.bookmarkIntro?.introModalShown ?? false;

  const checkIntoPending = useCallback(() => {
    if (!bookmarkIntroShown) {
      setShowBookmarkIntro(true);
      initData({
        bookmarkIntro: {
          introModalShown: true,
          tooltipShown: false,
        },
      });
    }
  }, [bookmarkIntroShown, initData]);

  useEffect(() => {
    if (isVisible) {
      RNAnimated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 25,
        bounciness: 0,
      }).start(() => {
        const start = Date.now();
        const wait = () => {
          const elapsed = Date.now() - start;
          if (elapsed >= 400) {
            RNAnimated.spring(scale, {
              toValue: 0,
              useNativeDriver: true,
              speed: 20,
              bounciness: 0,
            }).start(() => {
              if (onHide) onHide();
              checkIntoPending();
            });
          } else {
            rafRef.current = requestAnimationFrame(wait);
          }
        };
        rafRef.current = requestAnimationFrame(wait);
      });
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isVisible, scale, onHide, setShowBookmarkIntro, checkIntoPending]);

  const onCloseModal = () => {
    setShowBookmarkIntro(false);
  };

  const onPressBookmarks = () => {
    setShowBookmarkIntro(false);
    navigation.navigate('UserProfile', {
      screen: 'UserProfileOverview',
      params: { initialCard: 'SUBSCRIPTION' },
    });
  };

  return (
    <>
      <View pointerEvents="none" style={styles.bookmarkPopupView}>
        <RNAnimated.View
          style={[
            styles.bookmarkPopup,
            {
              transform: [{ scale }],
              opacity: scale,
            },
          ]}
        >
          <FastImage
            source={require('@images/meme-swipe-screen/bookmark.webp')}
            style={styles.bookmarkIcon}
          />
        </RNAnimated.View>
      </View>
      <ModalWrapper
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showBookmarkIntro}
      >
        <View style={styles.wrapper}>
          <Pressable style={styles.backgroundWrapper} onPress={onCloseModal} />
          <Animated.View
            entering={FadeIn.duration(500)}
            exiting={FadeOut.duration(200)}
            style={styles.toolTipWrapper}
          >
            <StyledText style={{ textAlign: 'center' }} variant="h3">
              Bookmarks are saved on the top section of your profile
            </StyledText>
            <FastImage
              source={require('@images/meme-swipe-screen/bookmark-info.webp')}
              style={styles.bookmarkInfo}
            />
            <Pressable
              style={styles.bookmarksButton}
              onPress={onPressBookmarks}
            >
              <StyledText style={{ color: colors.primary.yaleBlue }}>
                Bookmarks
              </StyledText>
              <ForwardIcon color={colors.primary.yaleBlue} size={14} />
            </Pressable>
          </Animated.View>
        </View>
      </ModalWrapper>
    </>
  );
};

export default React.memo(BookmarkPopupView);
