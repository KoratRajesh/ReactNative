import { AnalyticsManager, EventEnum } from '@managers';
import { PrimaryButton, StyledText, UnlockIcon } from '@components';
import { Modal, View } from 'react-native';
import type { NavigationProp, Props } from './types';
import { PurchasableGroupTypes } from '@types';
import { useAppAssets, useFetchInitData, useUserDetailsQuery } from '@hooks';
import { useEffect, useMemo, useState } from 'react';

import CardFrame from '../CardFrame';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { PaymentInvoiceModal } from '@navigation/flows/PostOnboarding/components';
import { QueryKeyGenerator } from '@utils';
import { colors, gradients } from '@foundation';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@providers';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import remoteConfig from '@react-native-firebase/remote-config';

/**
 1. For two_x_memes_activated, we will keep one modal
 2. After purchase [two_x_memes_exhausted], blue wala variant
 3. Common case for exhaustion_with_enough_profiles,exhaustion_with_enough_profiles,user_per_day_exhaustion,exhaustion_prompt_for_purchase
 */

const MEMEDATA = {
  user_per_day_exhaustion: {
    title: "You're out of memes for today!",
    metaText: `You can swipe memes at 12 AM ⏰ again. Or double your meme supply from today!`,
    gradientColors: gradients.twoXMemeCommonGradient,
  },
  exhaustion_prompt_for_purchase: {
    title: "You're out of memes for today!",
    metaText: `You can swipe memes at 12 AM ⏰ again. Or double your meme supply from today!`,
    gradientColors: gradients.twoXMemeCommonGradient,
  },
  two_x_memes_exhausted: {
    title: 'You’re out of memes for today!',
    metaText: `You’re out of 2x memes for the day. Swipe more memes at 12 AM ⏰`,
    gradientColors: ['#010302', '#0B2D2A', '#196A62'],
  },
  exhaustion_without_profiles: {
    title: "You're out of memes for today!",
    metaText: `You can swipe memes at 12 AM ⏰ again. Or double your meme supply from today!`,
    gradientColors: gradients.twoXMemeCommonGradient,
  },
  exhaustion_with_enough_profiles_A: {
    title: 'You’re out of profiles for today',
    metaText: `We've got more fish in the sea, just for a catch like you!`,
    gradientColors: gradients.twoXMemeCommonGradient,
  },
  exhaustion_with_enough_profiles_B: {
    title: 'See 2x profiles now',
    metaText: `You’re out of profiles for today.`,
    gradientColors: gradients.twoXMemeCommonGradient,
  },
};

const genderMap = {
  Male: 'two-x-men',
  Female: 'two-x-women',
  'Non-Binary': 'two-x-nb',
};

const LastMemeCard = ({ variant, isFirstCard, exhaustionLimit }: Props) => {
  const { data: isMonetizationEnabled } = useFetchInitData({
    select: (data) => data.isMonetizationEnabled,
  });
  const { data: gender } = useUserDetailsQuery({
    select: (data) => data.gender,
  });
  const { data: assets } = useAppAssets({ select: (data) => data.other });
  const assetUri = useMemo(() => {
    if (!assets || !gender) return '';
    return assets[genderMap[gender]];
  }, [assets, gender]);
  const queryClient = useQueryClient();

  const userType = remoteConfig().getString('meme_exhaustion_variation') || 'A';
  const exhaustionEnoughProfiles =
    variant === 'exhaustion_with_enough_profiles';
  const variantKey = exhaustionEnoughProfiles
    ? `${variant}_${userType}`
    : variant;
  const { metaText, title, gradientColors } = MEMEDATA[variantKey];
  const navigation = useNavigation<NavigationProp>();

  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const [type, setType] = useState<PurchasableGroupTypes | ''>('');
  const [invoiceTitle, setInvoiceTitle] = useState('');
  // const { data: offerLimits } = useFetchOfferLimits();
  // const { checkForSubscriptionOfferEligibility } = useFetchAvailableItems();
  // const onOfferPaymentSuccess = (
  //   type: PurchasableGroupTypes | '',
  //   label: string,
  //   didBuyAnything: boolean
  // ) => {
  //   if (!didBuyAnything) return;
  //   setIsInvoiceModalVisible(true);
  //   setType(type);
  //   setInvoiceTitle(label);
  //   queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
  //   queryClient.invalidateQueries({
  //     queryKey: QueryKeyGenerator.SwipeableMemes(),
  //   });
  // };

  const onPaymentSuccess = (
    type: PurchasableGroupTypes | '',
    label: string,
    didBuyAnything: boolean
  ) => {
    if (didBuyAnything) {
      setType(type);
      setInvoiceTitle(label);
      setIsInvoiceModalVisible(true);
      queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
      queryClient.invalidateQueries({
        queryKey: QueryKeyGenerator.SwipeableMemes(),
      });
    } else {
      // const isEligible = checkForSubscriptionOfferEligibility();
      // if (
      //   (offerLimits?.availableTriggerLimits?.premiumOffers ?? 0) > 0 &&
      //   isEligible &&
      //   Platform.OS !== 'ios'
      // ) {
      //   setTimeout(() => {
      //     navigation.navigate('PremiumDiscount', {
      //       groupType: 'TWO_X_MEMES',
      //       fromScreen: OfferVisibleOn.MEME_SWIPE,
      //       matchId: -1,
      //       onSuccess: onOfferPaymentSuccess,
      //       source:
      //         'Subscription Offer Bottom Sheet (Meme Exhaustion drop off)',
      //     });
      //   }, 1000);
      // }
    }
  };

  const onPressHandler = () => {
    if (!isMonetizationEnabled) {
      //
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.FeedScreen,
        eventName: 'Get 2x memes v2',
        properties: {
          variant,
          ...(exhaustionLimit && { exhaustion_limit: exhaustionLimit }),
        },
      });
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'TWO_X_MEMES',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
          source: 'Meme Exhaustion',
        },
      });
    }
  };

  const buttonTitle = exhaustionEnoughProfiles
    ? userType === 'A'
      ? 'Unlock more profiles'
      : 'Get 2x profiles'
    : 'Get 2x Memes';

  useEffect(() => {
    if (!isFirstCard) return;
    const todayDate = new Date().toISOString().split('T')[0];
    const eventDate = primitiveStorage.getString(
      MetaInfoStorageKeys.MemesExhaustedEventDate
    );
    const isNewDay = todayDate !== eventDate;
    if (isNewDay) {
      primitiveStorage.set(
        MetaInfoStorageKeys.MemesExhaustedEventDate,
        todayDate
      );
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeExhaustion,
        eventName: 'Get 2x memes card appeared',
        properties: {
          enough_profiles: exhaustionEnoughProfiles,
          cta_variant: buttonTitle.toLowerCase(),
          ...(exhaustionLimit && { exhaustion_limit: exhaustionLimit }),
        },
      });
    }
  }, [buttonTitle, exhaustionEnoughProfiles, exhaustionLimit, isFirstCard]);

  useEffect(() => {
    if (!!type && !!invoiceTitle) {
      setIsInvoiceModalVisible(true);
    }
  }, [invoiceTitle, type, variant]);
  return (
    <>
      <CardFrame extraStyles={{ borderWidth: 0 }}>
        <LinearGradient colors={gradientColors} style={{ flex: 1 }}>
          <View style={styles.sectionWrapper}>
            <FastImage source={{ uri: assetUri }} style={styles.genderImage} />
          </View>
          <View style={[styles.sectionWrapper, styles.bottomWrapper]}>
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/two-x-profile.webp')}
              style={styles.logo}
            />
            <View style={styles.bottomContentWrapper}>
              <View style={styles.textContainer}>
                <StyledText style={styles.bottomTitle} variant="h3">
                  {title}
                </StyledText>
                <StyledText style={styles.metaText} variant="b1-m">
                  {metaText}
                </StyledText>
              </View>
              <PrimaryButton
                icon={<UnlockIcon color={colors.primary.yaleBlue} size={16} />}
                label={buttonTitle}
                variant="white"
                onPress={onPressHandler}
              />
            </View>
          </View>
        </LinearGradient>
      </CardFrame>
      <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
        <PaymentInvoiceModal
          title={invoiceTitle}
          type={type}
          onClose={() => setIsInvoiceModalVisible(false)}
        />
      </Modal>
    </>
  );
};

export default LastMemeCard;
