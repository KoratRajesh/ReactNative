import * as Haptics from 'expo-haptics';
import { PlusWithBgIcon, PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef, useState } from 'react';
import { Dimensions, View } from 'react-native';
import type { MetaInfoProps, Props } from './types';

import { borderRadii, colors, dimensions, ICON_MAP } from '@foundation';
import { PurchasableGroupTypes } from '@types';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import styles from './styles';
const metaData: Partial<Record<PurchasableGroupTypes, MetaInfoProps>> = {
  SUBSCRIPTION: {
    images: [ICON_MAP['SUBSCRIPTION']],
    title: `You bought PREMIUM LITE`,
    message: ``,
  },
  SUBSCRIPTION_PLUS: {
    images: [ICON_MAP['SUBSCRIPTION_PLUS']],
    title: `You bought PREMIUM PRO`,
    message: ``,
  },
  SUBSCRIPTION_VIP: {
    images: [ICON_MAP['SUBSCRIPTION_VIP']],
    title: `You bought PREMIUM MAX`,
    message: ``,
  },
  SHORTCUT_PROFILE: {
    images: [ICON_MAP['SHORTCUT_PROFILE']],
    title: ``,
    message: `You can now see your Shortcut profiles. Go ahead and explore them.`,
  },
  SUPERLIKE: {
    images: [ICON_MAP['SUPERLIKE']],
    title: ``,
    message: `Really like someone? Use Supervibe to let them know :)`,
  },
  COMPLIMENT: {
    images: [ICON_MAP['COMPLIMENT']],
    title: ``,
    message: `Tell them why you like them before you match!`,
  },
  TWO_X_MEMES: {
    images: [ICON_MAP['TWO_X_MEMES']],
    title: ``,
    message: `Swipe double the memes everyday & see more profiles`,
  },
  REMATCH: {
    images: [ICON_MAP['REMATCH']],
    title: ``,
    message: `Use Rematch to message your expired matches`,
  },
  BOOST_PROFILE: {
    images: [ICON_MAP['BOOST_PROFILE']],
    title: ``,
    message: `You can activate it anytime from the profile page`,
  },
  BOOST_PROFILE_1_DAY: {
    images: [ICON_MAP['BOOST_PROFILE']],
    title: `You bought Profile Boost`,
    message: `You can activate it anytime from the profile page`,
  },
  POKE: {
    images: [ICON_MAP['POKE']],
    title: ``,
    message: `Poke her with a special message by Schmooze AI`,
  },
  READ_RECEIPT: {
    images: [ICON_MAP['READ_RECEIPT']],
    title: ``,
    message: `Activate Read Receipts to know when your messages are seen`,
  },
  CMB__SCP_BSP: {
    images: [ICON_MAP['SHORTCUT_PROFILE'], ICON_MAP['BOOST_PROFILE']],
    title: `You bought Rocket package`,
    message: `React to profiles from Shortcut, then boost for best results.`,
  },
  TRAVEL_PASS: {
    images: [ICON_MAP['TRAVEL_PASS']],
    title: ``,
    message: `Explore matches in new locations`,
  },
  AI_PROFILE_ASSISTANT: {
    images: [ICON_MAP['AI_MESSAGE']],
    title: `You bought AI for profile for lifetime`,
    message: `You can use this for picking your photos & writing prompts`,
  },
  AI_CALL_SECOND: {
    images: [ICON_MAP['AI_CALL_SECOND']],
    title: ``,
    message: `Have a great conversation with your favourite AI companion`,
  },
  UNDO_SNOOZE: {
    images: [ICON_MAP['UNDO_SNOOZE']],
    title: ``,
    message: `Snoozed someone by mistake? Undo to see them again!`,
  },
  U1_AI_SEARCH_REVEAL: {
    images: [ICON_MAP['U1_AI_SEARCH_REVEAL']],
    title: ``,
    message: `Now you can search and reveal profiles that match your type.`,
  },
  SY_ADVANCED_FILTER: {
    images: [ICON_MAP['SY_ADVANCED_FILTER']],
    title: ``,
    message: `Use filters to better browse the people who liked you`,
  },
  SY_UNLIMITED_LIKES: {
    images: [ICON_MAP['SY_UNLIMITED_LIKES']],
    title: ``,
    message: `Enjoy full access to everyone who likes you.`,
  },
};

//===============================================//
const PaymentSuccessWithInfoModal = ({
  buttonTitle,
  premiumInfoText,
  groupType,
  balance,
  footerButtonTitle = 'Continue',
  message,
  onPressFooterButton,
  title,
  expiryMessage,
  showBottomInfo = true,
}: Props) => {
  const isPremiumPurchase =
    groupType === 'SUBSCRIPTION' ||
    groupType === 'SUBSCRIPTION_PLUS' ||
    groupType === 'SUBSCRIPTION_VIP';
  const info = groupType === '' ? undefined : metaData[groupType];
  const header = title ?? info?.title;
  const modalInfoText = message ?? info?.message;
  const iconList = info?.images ?? [];

  const screenHeight = Dimensions.get('window').height;
  const slideProgress = useSharedValue(0);

  const [showSuccessCard, setShowSuccessCard] = useState(false);
  const [cardHeight, setCardHeight] = useState(0);

  const lottieRef = useRef<AnimatedLottieView>(null);

  const gradientColors = isPremiumPurchase
    ? (['#0C6267', '#05252C'] as const)
    : ([colors.background.arcticBlue, colors.background.arcticBlue] as const);

  useEffect(() => {
    lottieRef.current?.play();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }, 1000);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  const onAnimationFinish = () => {
    if (!showBottomInfo) {
      onPressFooterButton?.();
      return;
    }
    setShowSuccessCard(true);
  };

  useEffect(() => {
    if (showSuccessCard) {
      slideProgress.value = withTiming(1, { duration: 600 });
    }
  }, [showSuccessCard, slideProgress]);

  const calculatedShift = cardHeight > 0 ? Math.max(0, cardHeight / 2 - 72) : 0;

  const topStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(
          slideProgress.value,
          [0, 1],
          [0, -calculatedShift]
        ),
      },
    ],
  }));
  const bottomCardStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(slideProgress.value, [0, 1], [screenHeight, 0]),
      },
    ],
  }));

  return (
    <View style={styles.wrapper}>
      <LinearGradient colors={gradientColors} style={styles.bgWrapper} />
      <Animated.View style={[styles.centerContainer, topStyle]}>
        <AnimatedLottieView
          ref={lottieRef}
          cacheComposition
          autoPlay={false}
          loop={false}
          source={require('@lottie/common/tick-mark.json')}
          style={styles.lottie}
          onAnimationFinish={onAnimationFinish}
        />
        <StyledText
          style={isPremiumPurchase ? styles.whiteText : styles.blackText}
          variant={'h4-r'}
        >
          Payment successful
        </StyledText>
      </Animated.View>

      {showSuccessCard ? (
        isPremiumPurchase ? (
          <Animated.View
            style={[styles.bottomViewWrap, bottomCardStyle]}
            onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)}
          >
            <View style={styles.bottomViewInside}>
              <FastImage
                source={require('@images/interventions/rays.webp')}
                style={[styles.rays, { top: premiumInfoText ? -194 : -180 }]}
              />
              <View style={styles.productIconWrap}>
                <FastImage
                  resizeMode="contain"
                  source={iconList?.[0]}
                  style={styles.productIcon}
                />
              </View>

              <StyledText style={styles.whiteText} variant="h2">
                {header}
              </StyledText>
              {premiumInfoText ? (
                <StyledText style={styles.infoText}>
                  {premiumInfoText}
                </StyledText>
              ) : null}
              <View style={styles.btnWrap}>
                <PrimaryButton
                  label={buttonTitle ?? 'Continue'}
                  size="lg"
                  variant="white"
                  onPress={onPressFooterButton}
                />
              </View>
            </View>
          </Animated.View>
        ) : (
          <Animated.View
            style={[
              styles.innerWrapper,
              bottomCardStyle,
              { paddingBottom: footerButtonTitle ? 20 : 28 },
            ]}
            onLayout={(e) => setCardHeight(e.nativeEvent.layout.height)}
          >
            <View style={styles.infoWrap}>
              <View style={styles.topInfoWrap}>
                <View style={styles.iconGroup}>
                  {iconList.map((src, index) => (
                    <View key={index} style={styles.iconListWrap}>
                      <FastImage
                        resizeMode="contain"
                        source={src}
                        style={styles.image}
                      />
                      {index < iconList.length - 1 && (
                        <View style={styles.plusWrapper}>
                          <PlusWithBgIcon size={32} stroke={1.2} />
                        </View>
                      )}
                    </View>
                  ))}
                </View>
                {!!expiryMessage && (
                  <View
                    style={{
                      paddingHorizontal: 12,
                      borderWidth: 0.8,
                      borderColor: colors.greenShades.greenDull2,
                      borderRadius: borderRadii.md,
                      backgroundColor: colors.greenShades.gShadesGreen_9,
                      alignSelf: 'center',
                      marginTop: dimensions[2],
                      paddingVertical: dimensions[1],
                    }}
                  >
                    <StyledText
                      style={{ color: colors.greenShades.gShadesGreen_3 }}
                      variant="b2-m"
                    >
                      {expiryMessage}
                    </StyledText>
                  </View>
                )}
                {balance && balance > 0 ? (
                  <View style={styles.balanceInfoView}>
                    <StyledText>{`${balance} Left`}</StyledText>
                  </View>
                ) : null}
              </View>
              <View style={styles.textGroup}>
                {header ? (
                  <StyledText style={styles.title} variant="h3">
                    {header}
                  </StyledText>
                ) : null}
                {modalInfoText ? (
                  <StyledText style={styles.message}>
                    {modalInfoText}
                  </StyledText>
                ) : null}
              </View>
            </View>
            {footerButtonTitle ? (
              <View style={styles.footerButton}>
                <PrimaryButton
                  label={footerButtonTitle}
                  size="lg"
                  onPress={onPressFooterButton}
                />
              </View>
            ) : null}
          </Animated.View>
        )
      ) : null}
    </View>
  );
};

export default PaymentSuccessWithInfoModal;
