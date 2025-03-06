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
} from 'react-native-reanimated';
import Tip from '@components/oasis/Tooltip/Tip';
import { convertBase100ToHex } from '@utils';
// import Share from 'react-native-share';
// import ViewShot, { captureRef } from 'react-native-view-shot';

const FirstPersonalityInsights = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  // const shareInsiteRef = useRef<ViewShot>(null);
  const whatIsItSheetRef = useRef<BottomSheetRef>(null);
  const [showTip, setShowTip] = useState(false);

  const [showContent, setShowContent] = useState(false);
  const [showFooterHeader, setShowFooterHeader] = useState(false);

  useEffect(() => {
    const contentTimeout = setTimeout(() => setShowContent(true), 500);
    const footerTimeout = setTimeout(() => setShowFooterHeader(true), 2500);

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

  // const onPressShareWithFriends = () => {
  //   Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  //   navigation.navigate('MemePersonalityInsights', {
  //     screen: 'PersonalityInsightsHome',
  //   });
  // };

  // const onPressShareInsite = () => {
  //   captureRef(shareInsiteRef, {
  //     format: 'png',
  //     quality: 1,
  //   }).then(
  //     (uri) => {
  //       console.log('Image saved to:', uri);
  //       const formattedUri = `file://${uri}`;
  //       // Share.open({
  //       //   url: formattedUri,
  //       // })
  //       //   .then((res) => {
  //       //     console.log('Share successful:', res);
  //       //   })
  //       //   .catch((error) => {
  //       //     console.error('Share failed:', error);
  //       //   });
  //     },
  //     (error) => {
  //       console.error('Snapshot failed:', error);
  //     }
  //   );
  // };

  useEffect(() => {
    const timeout1 = setTimeout(() => {
      setShowTip(true);
    }, 6000);
    const timeout2 = setTimeout(() => {
      setShowTip(false);
    }, 8000);
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, []);

  // const timestamp = new Date().toISOString().replace(/[:.-]/g, '');
  // const newFileName = `Schmooze_${timestamp}.png`;

  return (
    <ScreenFrame>
      {/* Background Image (Visible Immediately) */}
      <FastImage
        source={require('@images/meme-personality-insights/pi_screen_bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.wrapper}>
        {/* Content Section (Appears with FadeIn after 0.5s) */}
        {showContent ? (
          <Animated.View entering={FadeIn.duration(800)} style={styles.wrapper}>
            <View style={styles.cardWrapper}>
              <PersonalityInsightsMainCard showAnimation />
            </View>
          </Animated.View>
        ) : null}

        {/* <View style={styles.cardWrapper}>
          <PersonalityInsightsMainCard />
        </View>
        <ViewShot
          ref={shareInsiteRef}
          options={{ format: 'png', quality: 1, fileName: newFileName }}
          style={styles.shareCardWrapper}
        >
          <PersonalityInsightsMainCard forShareInsite hideShareButton />
        </ViewShot> */}
        {/* Footer Section (Appears with FadeIn after 1.5s) */}
        {showFooterHeader ? (
          <Animated.View
            entering={FadeInDown.duration(800)}
            style={[styles.footer, buttonWrapperStyle]}
          >
            <View style={styles.divider} />
            <Pressable style={styles.shareButton} onPress={() => {}}>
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

        {/* <View style={[styles.footer, buttonWrapperStyle]}>
          <View style={styles.divider} />
          <Pressable
            style={styles.shareButton}
            onPress={onPressShareWithFriends}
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
        </View> */}
      </View>
      {/* Header Buttons (Appears with FadeIn after 1.5s) */}
      {showFooterHeader ? (
        <Animated.View
          entering={FadeInUp.duration(800)}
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
            <Show when={!showTip}>
              <WhatIsThisTooltip />
            </Show>
          </View>
        </Animated.View>
      ) : null}
      {/* <View style={[styles.headerWrap, wrapperStyle]}>
        <View style={styles.headerButtons}>
          <Pressable style={styles.closeButton} onPress={closeButtonHandler}>
            <CrossIcon color={colors.background.white} size={dimensions[4]} />
          </Pressable>
          <Pressable style={styles.closeButton} onPress={quesionButtonHandler}>
            <FaqIcon size={dimensions[4]} />
          </Pressable>
          <Show when={showTip}>
            <WhatIsThisTooltip />
          </Show>
        </View>
      </View> */}
      <BottomSheet ref={whatIsItSheetRef}>
        <WhatIsItBottomSheet />
      </BottomSheet>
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
