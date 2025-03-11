import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  FaqIcon,
  ScreenFrame,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { Pressable, View, ViewStyle } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import {
  PersonalityInsightsMainCard,
  WhatIsItBottomSheet,
} from '../../components';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Props } from './types';
import { useEffect, useRef, useState } from 'react';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Tip from '@components/oasis/Tooltip/Tip';
import { convertBase100ToHex } from '@utils';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { ShareImageSheetContent } from '../../components/PersonalityInsightsShareSheet/components';

const FirstPersonalityInsights = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const shareInsiteRef = useRef<ViewShot>(null);
  const whatIsItSheetRef = useRef<BottomSheetRef>(null);
  const shareImageSheet = useRef<BottomSheetRef>(null);
  const [showTip, setShowTip] = useState(false);

  const [showContent, setShowContent] = useState(false);
  const [showFooterHeader, setShowFooterHeader] = useState(false);
  const shareImageUrl = useRef('');

  useEffect(() => {
    const contentTimeout = setTimeout(() => setShowContent(true), 500);
    const footerTimeout = setTimeout(() => setShowFooterHeader(true), 4000);

    return () => {
      clearTimeout(contentTimeout);
      clearTimeout(footerTimeout);
    };
  }, []);

  const closeButtonHandler = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.goBack();
  };

  const quesionButtonHandler = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    whatIsItSheetRef.current?.present();
  };

  const onTapShareWithFriends = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // navigation.navigate('MemePersonalityInsights', {
    //   screen: 'PersonalityInsightsHome',
    // });
    onPressShareInsite();
  };

  const onPressShareInsite = () => {
    captureRef(shareInsiteRef, {
      format: 'png',
      quality: 1,
    }).then(
      (uri) => {
        console.log('Image saved to:', uri);
        const formattedUri = `file://${uri}`;
        shareImageUrl.current = formattedUri;
        shareImageSheet.current?.present();
        // Share.open({
        //   url: formattedUri,
        // })
        //   .then((res) => {
        //     console.log('Share successful:', res);
        //   })
        //   .catch((error) => {
        //     console.error('Share failed:', error);
        //   });
      },
      (error) => {
        console.error('Snapshot failed:', error);
      }
    );
  };

  useEffect(() => {
    const timeout1 = setTimeout(() => {
      setShowTip(true);
    }, 8000);
    const timeout2 = setTimeout(() => {
      setShowTip(false);
    }, 13000);
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, []);

  const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
  const newFileName = `Schmooze_${timestamp}.png`;
  const scale = useSharedValue(0.75);
  useEffect(() => {
    if (showContent) {
      scale.value = withTiming(1, { duration: 400 });
    }
  }, [scale, showContent]);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  // const searchMatchesRef = useRef<BottomSheetRef>(null);
  // const showMatchesSearch = () => {
  //   searchMatchesRef.current?.present();
  // };
  // const closeAllSheets = () => {
  //   // onDismiss();
  //   searchMatchesRef.current?.dismiss();
  //   // if (onSubmit) {
  //   //   onSubmit();
  //   // }
  // };

  return (
    <ScreenFrame>
      <FastImage
        source={require('@images/meme-personality-insights/pi_screen_bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.wrapper}>
        {showContent ? (
          <Animated.View
            entering={FadeIn.duration(800)}
            style={[styles.wrapper, animatedStyle]}
          >
            <View style={styles.cardWrapper}>
              <PersonalityInsightsMainCard
                showAnimation
                onTapShareButton={onTapShareWithFriends}
              />
            </View>
          </Animated.View>
        ) : null}

        {/* for Share Insights Card  */}
        <ViewShot
          ref={shareInsiteRef}
          options={{ format: 'png', quality: 1, fileName: newFileName }}
          style={styles.shareCardWrapper}
        >
          <PersonalityInsightsMainCard forShareInsiteUI />
        </ViewShot>

        {showFooterHeader ? (
          <Animated.View
            entering={FadeInDown.duration(600)}
            style={[styles.footer, buttonWrapperStyle]}
          >
            <View style={styles.divider} />
            <Pressable
              style={styles.shareButton}
              onPress={onTapShareWithFriends}
            >
              <ShareIcon
                color={colors.typography.tDisabled}
                size={dimensions[4]}
                strokeWidth={2}
              />
              <StyledText style={styles.shareButtonText} variant="b1-m">
                Share with friends
              </StyledText>
            </Pressable>
          </Animated.View>
        ) : null}
      </View>
      {showFooterHeader ? (
        <Animated.View
          entering={FadeInUp.duration(600)}
          style={[styles.headerWrap, wrapperStyle]}
        >
          <View style={styles.headerButtons}>
            <Pressable style={styles.closeButton} onPress={closeButtonHandler}>
              <CrossIcon color={colors.background.white} size={dimensions[4]} />
            </Pressable>
            <Pressable
              style={styles.closeButton}
              onPress={quesionButtonHandler}
            >
              <FaqIcon size={dimensions[4]} />
            </Pressable>
            <Show when={showTip}>
              <WhatIsThisTooltip />
            </Show>
          </View>
        </Animated.View>
      ) : null}
      <BottomSheet ref={whatIsItSheetRef}>
        <WhatIsItBottomSheet />
      </BottomSheet>
      <BottomSheet ref={shareImageSheet} snapPoints={['90%']}>
        <ShareImageSheetContent
          data={{
            flow: 'post',
            id: 1,
            shareThumbnailUrl: shareImageUrl.current,
            type: 'image',
            shareUrl: shareImageUrl.current,
            screen: '',
          }}
          onContactsOpen={() => {}}
          onSearchOpen={() => {}}
          onSubmit={() => {}}
        />
      </BottomSheet>
      {/* <BottomSheet ref={showMatchesSearch} snapPoints={['90%']}>
        <SearchMatchesBottomSheet
          data={{
            flow: 'post',
            id: 1,
            // shareThumbnailUrl: shareImageUrl.current,
            type: 'image',
            shareUrl: shareImageUrl.current,
            screen: '',
          }}
          // onContactsOpen={() => {}}
          // onSearchOpen={() => {}}
          onBack={() => {}}
          onSubmit={() => {}}
          selectedChatrooms={{}}
          setSelectedChatrooms={() => {}}
        />
      </BottomSheet> */}
    </ScreenFrame>
  );
};

const WhatIsThisTooltip = () => {
  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={styles.tooltipWrapper}
    >
      <View style={styles.tipWrapper}>
        <Tip color={colors.common.white + convertBase100ToHex(14)} size={8} />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          What is this?
        </StyledText>
      </View>
    </Animated.View>
  );
};

export default FirstPersonalityInsights;
