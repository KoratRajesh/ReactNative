import * as Haptics from 'expo-haptics';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, View, ViewToken } from 'react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import { Show, StyledText } from '@components';
import {
  ICON_MAP,
  // PROFILE_LANDING_PREMIUM_BORDER_GRADIENT,
  // PROFILE_LANDING_PREMIUM_DISCOUNT_COLOR,
  // PROFILE_LANDING_PREMIUM_ICON_MAP,
  constants,
  dimensions,
} from '@foundation';
import { ChipConfig, Props } from './types';
import {
  CoolProductItem,
  NudgeProductItem,
  PremiumItem,
  // PremiumListItem,
  PurchasedInfoItem,
} from '../../types';
import {
  useAiProfileFeatureStatus,
  useFetchAvailableItems,
  useFetchInitData,
  useIsFreeMemeExhausted,
  useShortcutConfigInfo,
  useToPokeProfiles,
  useUserDetailsQuery,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationProp } from '../../types';
import { PurchasableGroupTypes } from '@types';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { getFemaleList, getMaleList } from './helpers';
import NudgeCard from './NudgeCard';
import ProductChip from './ProductChip';
import PremiumChip from './PremiumChip';

const SubscriptionBalanceNudges = ({
  offerType,
  onSuccess,
  showChip,
  discount,
  isOfferActive,
  openCancelAutoRenewal,
}: Props) => {
  const { data: initData } = useFetchInitData();
  const { data: userDetails } = useUserDetailsQuery({});
  const { data: availableItems } = useFetchAvailableItems();
  const navigation = useNavigation<NavigationProp>();

  const {
    aiProfileAssistantAvailable,
    isAiProfileLifetime,
    aiProfileLifetime,
    aiProfileInPremiumDays,
  } = useAiProfileFeatureStatus();
  const isFreeMemeExhausted = useIsFreeMemeExhausted();

  const hasPremium = useMemo(() => {
    return availableItems?.hasPremium ?? false;
  }, [availableItems?.hasPremium]);

  const premiumType = useMemo(() => {
    return availableItems?.premiumDetails?.groupType;
  }, [availableItems?.premiumDetails?.groupType]);

  const purchasedAnyItems = useMemo(() => {
    if (!availableItems) return false;
    if (availableItems.hasPremium) return true;
    if (isAiProfileLifetime) return true;

    const itemsExpireAt = availableItems.itemsExpireAt;
    if (itemsExpireAt) {
      const hasAnyValidExpiry = Object.values(itemsExpireAt).some(
        (expiry) => !!expiry && expiry > Date.now()
      );
      if (hasAnyValidExpiry) return true;
    }
    const keys: (keyof typeof availableItems.itemsAvailable)[] = [
      'compliment',
      'superlike',
      'readReceipt',
      'shortcutProfile',
      'rematch',
      'twoXMemes',
      'poke',
      'boostProfile',
      'boostProfile1Day',
      'aiCallSecond',
      'undoSnooze',
      'u1AiSearchReveal',
      'syAdvancedFilter',
      'syUnlimitedLikes',
    ];

    const items = availableItems.itemsAvailable;
    if (!items) return false;

    return keys.some((key) => (items[key] ?? 0) > 0);
  }, [availableItems, isAiProfileLifetime]);

  const isMoreThan7Days = useMemo(() => {
    if (!userDetails?.onboardingCompletedAt) return false;
    try {
      const completionTime = Date.parse(userDetails.onboardingCompletedAt);
      return (
        !isNaN(completionTime) &&
        Date.now() - completionTime > constants.MS_IN_SEVEN_DAYS
      );
    } catch (e) {
      return false;
    }
  }, [userDetails?.onboardingCompletedAt]);

  const { data: pokeProfilesData } = useToPokeProfiles();
  const isPokeProfilesAvailable = useMemo(() => {
    return (pokeProfilesData?.suggestions ?? []).length > 0;
  }, [pokeProfilesData]);

  const { eligiblePlans, isShortcutMinPostsInteracted } =
    useShortcutConfigInfo();
  const isShortcutAvailable = useMemo(() => {
    return isShortcutMinPostsInteracted && (eligiblePlans ?? []).length > 0;
  }, [eligiblePlans, isShortcutMinPostsInteracted]);

  const isAiProfileAvailable = useMemo(() => {
    return !isAiProfileLifetime && aiProfileAssistantAvailable;
  }, [aiProfileAssistantAvailable, isAiProfileLifetime]);

  const hasBalance = useMemo<
    Partial<Record<PurchasableGroupTypes, boolean>>
  >(() => {
    if (!availableItems) return {};
    const itemsAvailable = availableItems.itemsAvailable;
    if (!itemsAvailable) return {};

    return {
      COMPLIMENT: itemsAvailable.compliment > 0,
      READ_RECEIPT: itemsAvailable.readReceipt > 0,
      SUBSCRIPTION: availableItems.hasPremium,
      SUPERLIKE: itemsAvailable.superlike > 0,
      SHORTCUT_PROFILE: itemsAvailable.shortcutProfile > 0,
      TWO_X_MEMES: itemsAvailable.twoXMemes > 0,
      POKE: itemsAvailable.poke > 0,
      BOOST_PROFILE: itemsAvailable.boostProfile > 0,
      REMATCH: itemsAvailable.rematch > 0,
      UNDO_SNOOZE: itemsAvailable.undoSnooze > 0,
    };
  }, [availableItems]);

  const userMedia =
    userDetails && userDetails.userMedia.length > 0
      ? userDetails.userMedia[0]?.photoUrl
      : '';

  const list = useMemo(() => {
    const params = {
      isFreeMemeExhausted,
      hasBalance,
      isPokeProfilesAvailable,
      isOfferActive,
      isAiProfileAvailable,
    };

    if (userDetails?.gender === 'Male') {
      return getMaleList({
        ...params,
        isMoreThan7Days,
        isShortcutAvailable,
        userMedia,
      });
    }
    return getFemaleList({ ...params, userMedia });
  }, [
    userDetails?.gender,
    isFreeMemeExhausted,
    hasBalance,
    isPokeProfilesAvailable,
    isOfferActive,
    isAiProfileAvailable,
    isMoreThan7Days,
    isShortcutAvailable,
    userMedia,
  ]);

  const coolFeaturesList = useMemo<CoolProductItem[]>(() => {
    const commonFeatures: CoolProductItem[] = [
      // {
      //   title: 'People finder',
      //   icon: ICON_MAP['U1_AI_SEARCH_REVEAL'],
      //   key: 'U1_AI_SEARCH_REVEAL',
      // },
      { title: 'Poke', icon: ICON_MAP['POKE'], key: 'POKE' },
      {
        title: 'Compliments',
        icon: ICON_MAP['COMPLIMENT'],
        key: 'COMPLIMENT',
      },
      {
        title: 'Supervibe',
        icon: ICON_MAP['SUPERLIKE'],
        key: 'SUPERLIKE',
      },
      {
        title: '2x memes',
        icon: ICON_MAP['TWO_X_MEMES'],
        key: 'TWO_X_MEMES',
      },
    ];
    if (userDetails?.gender === 'Male' && isShortcutAvailable) {
      commonFeatures.splice(1, 0, {
        title: 'Shortcuts',
        icon: ICON_MAP['SHORTCUT_PROFILE'],
        key: 'SHORTCUT_PROFILE',
      });
    }
    commonFeatures.push({
      title: 'See all',
      variant: 'blue',
    });
    return commonFeatures;
  }, [userDetails?.gender, isShortcutAvailable]);

  /*const SchmoozePremiumList = useMemo<PremiumListItem[]>(
    () => [
      {
        icon: PROFILE_LANDING_PREMIUM_ICON_MAP.LITE_TEXT,
        key: 'SUBSCRIPTION',
        bgImage: PROFILE_LANDING_PREMIUM_ICON_MAP.LITE_BG,
        discountBgColor: PROFILE_LANDING_PREMIUM_DISCOUNT_COLOR.LITE,
        // discountText: '50% off',
        borderGradient: PROFILE_LANDING_PREMIUM_BORDER_GRADIENT.LITE,
      },
      {
        icon: PROFILE_LANDING_PREMIUM_ICON_MAP.PRO_TEXT,
        key: 'SUBSCRIPTION_PLUS',
        bgImage: PROFILE_LANDING_PREMIUM_ICON_MAP.PRO_BG,
        discountBgColor: PROFILE_LANDING_PREMIUM_DISCOUNT_COLOR.PRO,
        // discountText: '50% off',
        borderGradient: PROFILE_LANDING_PREMIUM_BORDER_GRADIENT.PRO,
      },
      {
        icon: PROFILE_LANDING_PREMIUM_ICON_MAP.MAX_TEXT,
        key: 'SUBSCRIPTION_VIP',
        bgImage: PROFILE_LANDING_PREMIUM_ICON_MAP.MAX_BG,
        discountBgColor: PROFILE_LANDING_PREMIUM_DISCOUNT_COLOR.MAX,
        // discountText: '50% off',
        borderGradient: PROFILE_LANDING_PREMIUM_BORDER_GRADIENT.MAX,
      },
    ],
    []
  );*/

  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      onSuccess?.(type, label, didBuyAnything, undefined);
    },
    [onSuccess]
  );

  const isAutoRenewEnabled =
    availableItems?.otherActiveRenewableSubscription?.autoRenewEnabled;
  const onPremiumSubscriptionSuccess = useCallback(() => {
    if (isAutoRenewEnabled) {
      openCancelAutoRenewal();
    }
  }, [openCancelAutoRenewal, isAutoRenewEnabled]);

  const navigateToPricing = useCallback(
    ({ groupType }: { groupType: PurchasableGroupTypes }) => {
      if (!initData?.isMonetizationEnabled) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        return;
      }

      const isCombo = groupType === 'CMB__SCP_BSP';
      const isAiProfile = groupType === 'AI_PROFILE_ASSISTANT';
      const isPremiumTier =
        groupType === 'SUBSCRIPTION' ||
        groupType === 'SUBSCRIPTION_PLUS' ||
        groupType === 'SUBSCRIPTION_VIP';

      if (isPremiumTier) {
        navigation.navigate('Monetization', {
          screen: 'PremiumTiers',
          params: {
            groupType,
            source: 'Profile Landing Page',
            onPaymentSuccess: onPremiumSubscriptionSuccess,
          },
        });
      } else {
        navigation.navigate('Monetization', {
          screen: isAiProfile
            ? 'AIPlansScreen'
            : isCombo
            ? 'ComboOfferScreen'
            : 'Pricing',
          params: {
            groupType,
            isSwipeable: !isAiProfile && !isCombo,
            onSuccess: isAiProfile ? onSuccessAIPlans : onSuccess,
            source: 'Profile Landing Page',
          },
        });
      }
    },
    [
      initData?.isMonetizationEnabled,
      navigation,
      onSuccess,
      onSuccessAIPlans,
      onPremiumSubscriptionSuccess,
    ]
  );

  const onPressBucketItem = useCallback(
    (
      groupType: PurchasableGroupTypes,
      isCardClick: boolean,
      allOptions: PremiumItem[],
      cardIndex: number,
      productIndex: number
    ) => {
      const otherKeys = allOptions
        .filter((item) => item.key !== groupType)
        .map((item) => item.key);

      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: isCardClick ? 'Card clicked' : 'Product selected',
        properties: {
          is_discount_visible: isOfferActive,
          card_index: cardIndex + 1,
          product_index: productIndex + 1,
          product: groupType,
          other_product: otherKeys.join(','),
          is_ai_for_profile_visible: isAiProfileAvailable,
        },
      });
      navigateToPricing({ groupType });
    },
    [isOfferActive, isAiProfileAvailable, navigateToPricing]
  );

  const onPressPremiumCard = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Schmooze Premium',
      properties: {
        clicked_on: 'chip',
        offer_type: offerType,
        groupType: availableItems?.premiumDetails.groupType,
        validityType: availableItems?.premiumDetails.validityType,
      },
    });

    if (!initData?.isMonetizationEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }
    navigation.navigate('UserPurchaseDetails');
  }, [
    offerType,
    availableItems?.premiumDetails.groupType,
    availableItems?.premiumDetails.validityType,
    initData?.isMonetizationEnabled,
    navigation,
  ]);

  const onPressFeatureItem = useCallback(
    ({
      isPremium,
      cardIndex,
      groupType,
    }: {
      isPremium: boolean;
      cardIndex: number;
      groupType?: PurchasableGroupTypes;
    }) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: isPremium
          ? 'Schmooze Premium Card Click'
          : 'Cool Features Click',
        properties: {
          clicked_on: 'chip',
          card_name: groupType ?? 'See All',
          offer_type: offerType,
          card_index: cardIndex,
          ...(isPremium && { is_discounted_offer: discount ? 'yes' : 'no' }),
          existing_plan_groupType: availableItems?.premiumDetails.groupType,
        },
      });
      navigateToPricing({ groupType: groupType ?? 'SUPERLIKE' });
    },
    [
      availableItems?.premiumDetails.groupType,
      navigateToPricing,
      offerType,
      discount,
    ]
  );

  const onPressBalanceChip = useCallback(
    (groupType: PurchasableGroupTypes) => {
      if (
        groupType === 'AI_PROFILE_ASSISTANT' ||
        groupType === 'AI_CALL_SECOND' ||
        groupType === 'INCOGNITO_MODE'
      )
        return;
      if (groupType === 'SHORTCUT_PROFILE' && !isShortcutAvailable) return;

      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName:
          groupType === 'SHORTCUT_PROFILE'
            ? 'Shortcut'
            : groupType.toLowerCase(),
        properties: { clicked_on: 'Chip', groupType },
      });
      navigateToPricing({ groupType });
    },
    [isShortcutAvailable, navigateToPricing]
  );

  const CHIPS_CONFIG = useMemo<ChipConfig[]>(
    () => [
      {
        groupType: 'SUPERLIKE',
        suffix: 'Supervibe',
        logic: 'allocated_vs_available',
        key: 'superlike',
      },
      {
        groupType: 'COMPLIMENT',
        suffix: 'Compliment',
        logic: 'allocated_vs_available',
        key: 'compliment',
      },
      {
        groupType: 'BOOST_PROFILE',
        suffix: 'Boost',
        logic: 'allocated_vs_available',
        key: 'boostProfile',
      },
      {
        groupType: 'POKE',
        suffix: 'Poke',
        logic: 'allocated_vs_available',
        key: 'poke',
      },
      {
        groupType: 'SHORTCUT_PROFILE',
        suffix: 'Shortcuts',
        logic: 'allocated_vs_available',
        key: 'shortcutProfile',
      },
      {
        groupType: 'TWO_X_MEMES',
        suffix: '2x profile',
        logic: 'expires_at',
        key: 'twoXMemes',
      },
      {
        groupType: 'READ_RECEIPT',
        suffix: 'Read Receipt',
        logic: 'allocated_vs_available',
        key: 'readReceipt',
      },
      {
        groupType: 'REMATCH',
        suffix: 'Rematch',
        logic: 'allocated_vs_available',
        key: 'rematch',
      },
      {
        groupType: 'AI_PROFILE_ASSISTANT',
        suffix: 'Ai For Profile',
        logic: 'expires_at',
        key: 'aiProfileAssistant',
      },
      {
        groupType: 'BOOST_PROFILE_1_DAY',
        suffix: 'Boost',
        logic: 'allocated_vs_available',
        key: 'boostProfile1Day',
      },
      {
        groupType: 'UNDO_SNOOZE',
        suffix: 'Undo Snooze',
        logic: 'allocated_vs_available',
        key: 'undoSnooze',
      },
      {
        groupType: 'TRAVEL_PASS',
        suffix: 'Travel Pass',
        logic: 'expires_at',
        key: 'travelPass',
      },
      {
        groupType: 'INCOGNITO_MODE',
        suffix: 'Incognito Mode',
        logic: 'expires_at',
        key: 'incognitoMode',
      },
      {
        groupType: 'SY_ADVANCED_FILTER',
        suffix: 'Advanced Filter',
        logic: 'expires_at',
        key: 'syAdvancedFilter',
      },
      {
        groupType: 'SY_UNLIMITED_LIKES',
        suffix: 'Unlimited Likes',
        logic: 'expires_at',
        key: 'syUnlimitedLikes',
      },
      {
        groupType: 'U1_AI_SEARCH_REVEAL',
        suffix: 'People finder',
        logic: 'allocated_vs_available',
        key: 'u1AiSearchReveal',
      },
    ],
    []
  );

  const chipsData = useMemo(() => {
    if (!availableItems) return [];
    const items = availableItems.itemsAvailable;
    const itemsAllocated = availableItems.itemsAllocated;
    const itemsExpireAt = availableItems.itemsExpireAt;

    if (!items || !itemsAllocated) return [];

    const chips: PurchasedInfoItem[] = [];

    CHIPS_CONFIG.forEach((config) => {
      const { suffix, logic, key, groupType } = config;
      const source = ICON_MAP[groupType];
      let count: number | string | undefined = undefined;
      if (logic === 'allocated_vs_available') {
        const allocated = itemsAllocated[key] ?? 0;
        const available = items[key] ?? 0;
        count =
          allocated >= 99999
            ? allocated
            : available > 0
            ? available
            : undefined;
        if (
          hasPremium &&
          (groupType === 'SUPERLIKE' || groupType === 'COMPLIMENT')
        ) {
          count = available;
        }
      } else if (logic === 'expires_at') {
        const expiresAt = itemsExpireAt?.[key as keyof typeof itemsExpireAt];
        const available = items[key] ?? 0;
        if (expiresAt) {
          const diffInMs = expiresAt - Date.now();
          const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
          count = Math.max(diffInDays, 0);
        } else if (available > 0) {
          count = 99999;
        } else if (
          groupType === 'AI_PROFILE_ASSISTANT' &&
          isAiProfileLifetime
        ) {
          if (aiProfileLifetime) {
            count = 99999;
          } else {
            count = aiProfileInPremiumDays ?? 0;
          }
        }
      }
      if (count !== undefined) {
        chips.push({
          groupType,
          count,
          suffix,
          source,
          isVisible: true,
        });
      }
    });
    if (items.aiCallSecond > 0) {
      const minutes = Math.floor(items.aiCallSecond / 60);
      const seconds = items.aiCallSecond % 60;
      const formattedTime = `${String(minutes).padStart(2, '0')}:${String(
        seconds
      ).padStart(2, '0')}`;
      const minText = minutes > 1 ? 'mins' : 'min';
      chips.push({
        groupType: 'AI_CALL_SECOND',
        suffix: `${minText} left`,
        count: formattedTime,
        source: ICON_MAP['AI_CALL_SECOND'],
        isVisible: items.aiCallSecond > 0,
      });
    }
    return chips;
  }, [
    availableItems,
    CHIPS_CONFIG,
    hasPremium,
    isAiProfileLifetime,
    aiProfileLifetime,
    aiProfileInPremiumDays,
  ]);

  const [scrollViewWidth, setScrollViewWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [visibleCards, setVisibleCards] = useState<number[]>([]);

  const onViewableItemsChanged = useRef(
    ({
      viewableItems,
    }: {
      viewableItems: Array<ViewToken<NudgeProductItem>>;
    }) => {
      const fullyVisible = viewableItems
        .filter((v) => v.index !== null)
        .map((v) => v.index as number);
      setVisibleCards(fullyVisible);
    }
  ).current;

  /*const renderPremiumItem = useCallback(
    ({ item, index }: { item: PremiumListItem; index: number }) => {
      const { key, icon, bgImage, borderGradient } = item;
      const discountText = discount ? `${discount}% off` : undefined;
      return (
        <Pressable
          key={key}
          style={styles.premiumListItem}
          onPress={() =>
            onPressFeatureItem({
              isPremium: true,
              cardIndex: index + 1,
              groupType: item.key as PurchasableGroupTypes,
            })
          }
        >
          <LinearGradient
            colors={borderGradient}
            style={styles.premiumItemBg}
          />
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FastImage
              resizeMode="cover"
              source={bgImage}
              style={styles.premiumItemBg}
            />
            <FastImage
              resizeMode="contain"
              source={icon}
              style={styles.premiumIcon}
            />
          </View>
          {discountText ? (
            <View
              style={[
                styles.discountTagWrap,
                { backgroundColor: item.discountBgColor },
              ]}
            >
              <StyledText style={styles.discountTag} variant="c2-m">
                {discountText}
              </StyledText>
            </View>
          ) : null}
        </Pressable>
      );
    },
    [discount, onPressFeatureItem]
  );*/

  const renderCoolFeatureItem = useCallback(
    ({ item, index }: { item: CoolProductItem; index: number }) => (
      <Pressable
        key={item.key}
        style={styles.coolFeatureItem}
        onPress={() =>
          onPressFeatureItem({
            isPremium: false,
            cardIndex: index + 1,
            groupType: item.key,
          })
        }
      >
        <Show
          when={item.variant === 'blue'}
          fallback={
            <>
              <FastImage
                resizeMode="contain"
                source={item.icon}
                style={styles.coolProductIcon}
              />
              <StyledText variant="b2-m">{item.title}</StyledText>
            </>
          }
        >
          <LinearGradient
            colors={['#0E5E91', '#0D3B5C']}
            style={styles.bgGradient}
          />
          <StyledText style={styles.coolProductTitle}>{item.title}</StyledText>
        </Show>
      </Pressable>
    ),
    [onPressFeatureItem]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: NudgeProductItem; index: number }) => (
      <NudgeCard
        key={item.title}
        cardIndex={index}
        chipText={item.comboTag}
        discount={discount}
        discountAvailable={isOfferActive}
        isCombo={item.isCombo}
        isFullyVisible={visibleCards.includes(index)}
        isSingleObject={list.length === 1}
        options={item.products}
        showChip={item.discountAvailable ?? false ? showChip : false}
        title={item.title}
        onPressChip={onPressBucketItem}
      />
    ),
    [
      discount,
      isOfferActive,
      visibleCards,
      list.length,
      showChip,
      onPressBucketItem,
    ]
  );

  const visibleChipsData = useMemo(() => {
    return chipsData.filter((chip) => chip.isVisible);
  }, [chipsData]);

  const renderProductChip = useCallback(
    ({ item }: { item: PurchasedInfoItem }) => {
      return (
        <ProductChip
          count={item.count}
          label={item.suffix}
          source={item.source}
          onPress={() => onPressBalanceChip(item.groupType)}
        />
      );
    },
    [onPressBalanceChip]
  );

  const titleChip = hasPremium ? 'YOU’RE A PREMIUM MEMBER' : 'BALANCE';
  const chipIcon = hasPremium
    ? require('@images/user-profile/PIP_crown.webp')
    : require('@images/phone-number-screen/doge.webp');

  return (
    <View style={styles.wrapper}>
      <Show when={purchasedAnyItems}>
        <View style={styles.purchasedInfoWrap}>
          <View
            style={[
              styles.balanceTitleWrap,
              hasPremium && styles.chipPremiumIcon,
            ]}
          >
            <Show when={hasPremium}>
              <LinearGradient
                colors={['#0C6267', '#05252C']}
                style={styles.bgGradient}
              />
            </Show>
            <FastImage
              resizeMode="contain"
              source={chipIcon}
              style={styles.doge}
            />
            <StyledText
              style={[styles.balanceTitle, hasPremium && styles.tidalGreen]}
            >
              {titleChip}
            </StyledText>
          </View>
          <View style={styles.purchasedBalanceInfoWrap}>
            <FlatList
              horizontal
              data={visibleChipsData}
              keyExtractor={(item) => item.groupType}
              renderItem={renderProductChip}
              scrollEnabled={contentWidth > scrollViewWidth}
              showsHorizontalScrollIndicator={false}
              ListHeaderComponent={
                hasPremium ? (
                  <PremiumChip
                    premiumType={premiumType}
                    onPress={onPressPremiumCard}
                  />
                ) : null
              }
              contentContainerStyle={{
                flexGrow: 1,
                columnGap: dimensions[2],
                justifyContent:
                  contentWidth > scrollViewWidth ? 'flex-start' : 'center',
              }}
              onContentSizeChange={setContentWidth}
              onLayout={(e) => setScrollViewWidth(e.nativeEvent.layout.width)}
            />
          </View>
        </View>
      </Show>
      {/* <View style={{ gap: 12 }}>
        <StyledText style={styles.title} variant="h4">
          Get Schmooze premium
        </StyledText>
        <View style={styles.premiumList}>
          {SchmoozePremiumList.map((chip, index) =>
            renderPremiumItem({ item: chip, index })
          )}
        </View>
      </View> */}

      <View style={{ gap: 12 }}>
        <StyledText style={styles.title} variant="h4">
          Cool features to purchase
        </StyledText>
        <FlatList
          horizontal
          contentContainerStyle={styles.listView}
          data={coolFeaturesList}
          keyExtractor={(item) => item.key || 'see-all'}
          renderItem={renderCoolFeatureItem}
          scrollEnabled={coolFeaturesList.length > 1}
          showsHorizontalScrollIndicator={false}
          viewabilityConfig={{ itemVisiblePercentThreshold: 100 }}
        />
      </View>

      <View style={{ gap: 12 }}>
        <StyledText style={styles.title} variant="h4">
          {purchasedAnyItems
            ? 'Recommended for you'
            : 'Get best out of schmooze'}
        </StyledText>
        <FlatList
          horizontal
          contentContainerStyle={styles.listView}
          data={list}
          keyExtractor={(item) => item.title}
          renderItem={renderItem}
          scrollEnabled={list.length > 1}
          showsHorizontalScrollIndicator={false}
          viewabilityConfig={{ itemVisiblePercentThreshold: 100 }}
          onViewableItemsChanged={onViewableItemsChanged}
        />
      </View>
    </View>
  );
};

export default React.memo(SubscriptionBalanceNudges);
