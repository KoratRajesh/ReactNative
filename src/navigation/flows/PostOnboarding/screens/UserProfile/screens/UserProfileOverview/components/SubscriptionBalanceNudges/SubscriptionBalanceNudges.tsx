import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleProp,
  View,
  ViewStyle,
  ViewToken,
} from 'react-native';
import { ForwardIcon, PremiumIcon, Show, StyledText } from '@components';
import {
  ICON_MAP,
  PREMIUM_ICON_MAP,
  colors,
  constants,
  dimensions,
} from '@foundation';
import {
  NudgeCardProps,
  PremiumChipProps,
  ProductChipProps,
  Props,
  PurchasableChipProps,
} from './types';
import {
  CoolProductItem,
  NudgeProductItem,
  PremiumItem,
  PremiumListItem,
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
import { useCallback, useMemo, useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { NavigationProp } from '../../types';
import { PurchasableGroupTypes } from '@types';
import { ScrollView } from 'react-native-gesture-handler';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';

const screenWidth = Dimensions.get('window').width;

const SUBSCRIPTION_CONFIG = {
  SUBSCRIPTION_VIP: {
    icon: ICON_MAP.SUBSCRIPTION_VIP,
    title: 'VIP',
  },
  SUBSCRIPTION_PLUS: {
    icon: ICON_MAP.SUBSCRIPTION_PLUS,
    title: 'PLUS',
  },
  SUBSCRIPTION: {
    icon: ICON_MAP.SUBSCRIPTION,
    title: 'Premium',
  },
};

// ============================================================================================================ //
const reorderWithPremiumPriority = (
  products: PremiumItem[],
  hasBalance: Partial<Record<PurchasableGroupTypes, boolean>>
) => {
  const subscription = products.find((p) => p.key === 'SUBSCRIPTION');
  const others = products.filter((p) => p.key !== 'SUBSCRIPTION');
  const reorderedOthers = others.sort((a, b) => {
    const aHas = hasBalance[a.key] ?? false;
    const bHas = hasBalance[b.key] ?? false;
    return Number(aHas) - Number(bHas);
  });
  if (!hasBalance['SUBSCRIPTION'] && subscription) {
    return [subscription, ...reorderedOthers];
  }
  return [...reorderedOthers, ...(subscription ? [subscription] : [])];
};
// ============================================================================================================ //
const reorderByBalance = (
  products: PremiumItem[],
  hasBalance: Partial<Record<PurchasableGroupTypes, boolean>>
) =>
  products.sort((a, b) => {
    const aHas = hasBalance[a.key] ?? false;
    const bHas = hasBalance[b.key] ?? false;
    return Number(aHas) - Number(bHas);
  });
// ============================================================================================================ //

const getMaleList = ({
  isFreeMemeExhausted,
  isMoreThan7Days,
  hasBalance,
  isPokeProfilesAvailable,
  isShortcutAvailable,
  isOfferActive,
  userMedia,
  isAiProfileAvailable,
}: {
  isFreeMemeExhausted: boolean;
  isMoreThan7Days: boolean;
  hasBalance: Partial<Record<PurchasableGroupTypes, boolean>>;
  isPokeProfilesAvailable: boolean;
  isShortcutAvailable: boolean;
  isOfferActive: boolean;
  userMedia: string;
  isAiProfileAvailable: boolean;
}): NudgeProductItem[] => {
  const list: NudgeProductItem[] = [];
  // bucket: Compliment, Superlike, Subscription
  const premiumBucket: NudgeProductItem = {
    title: 'wanna impress? Do it with your opening move.',
    products: reorderWithPremiumPriority(
      [
        {
          key: 'COMPLIMENT',
          title: 'Compliments',
          icon: ICON_MAP['COMPLIMENT'],
        },
        { key: 'SUPERLIKE', title: 'Supervibes', icon: ICON_MAP['SUPERLIKE'] },
      ],
      hasBalance
    ),
    discountAvailable: true,
  };

  const rocketPackage: NudgeProductItem = {
    title: 'Get top profiles + Boosted in their list = More matches',
    products: [
      {
        key: 'CMB__SCP_BSP',
        title: 'Rocket package',
        images: [ICON_MAP['SHORTCUT_PROFILE'], ICON_MAP['BOOST_PROFILE']],
      },
    ],
    comboTag: 'COMBO',
    discountAvailable: false,
    isCombo: true,
  };

  if (!isMoreThan7Days && isShortcutAvailable) {
    list.push(rocketPackage);
  }

  //first bucket: 2x profile + Shortcut (only if at least one exists)
  const firstBucketProducts: PremiumItem[] = [];
  if (isFreeMemeExhausted) {
    firstBucketProducts.push({
      key: 'TWO_X_MEMES',
      title: '2x profile',
      icon: ICON_MAP['TWO_X_MEMES'],
    });
  }
  if (isShortcutAvailable) {
    firstBucketProducts.push({
      key: 'SHORTCUT_PROFILE',
      title: 'Shortcut',
      icon: ICON_MAP['SHORTCUT_PROFILE'],
    });
  }
  if (firstBucketProducts.length > 0) {
    list.push({
      title: 'Want more vibing profiles? Unlock now!',
      products: reorderByBalance(firstBucketProducts, hasBalance),
      discountAvailable: false,
    });
  }

  // Ai for profile
  if (isAiProfileAvailable) {
    list.push({
      title: 'Improve your bio & photo with Schmooze AI ',
      products: reorderByBalance(
        [
          {
            key: 'AI_PROFILE_ASSISTANT',
            title: 'AI for profile',
            icon: ICON_MAP['AI_PROFILE_ASSISTANT'],
          },
        ],
        hasBalance
      ),
      discountAvailable: false,
    });
  }

  if (!isOfferActive) {
    list.push(premiumBucket);
  }
  // second bucket: Boost + optional Poke
  const secondBucketProducts: PremiumItem[] = [
    {
      key: 'BOOST_PROFILE',
      title: 'Boost',
      images: [{ uri: userMedia }, ICON_MAP['BOOST_PROFILE']],
    },
  ];
  if (isPokeProfilesAvailable) {
    secondBucketProducts.push({
      key: 'POKE',
      title: 'Poke',
      icon: ICON_MAP['POKE'],
    });
  }
  const secondBucket: NudgeProductItem = {
    title: 'Getting ghosted? Make them notice you.',
    products: reorderByBalance(secondBucketProducts, hasBalance),
    discountAvailable: false,
  };
  if (isMoreThan7Days) {
    list.unshift(secondBucket);
    if (isShortcutAvailable) {
      list.unshift(rocketPackage);
    }
  } else {
    list.push(secondBucket);
  }

  // when offer active premium bucket always comes first
  if (isOfferActive) {
    return [premiumBucket, ...list.filter((s) => s.products.length > 0)];
  }
  return list.filter((s) => s.products.length > 0);
};
// ============================================================================================================ //

const getFemaleList = ({
  isFreeMemeExhausted,
  hasBalance,
  isAiProfileAvailable,
  isPokeProfilesAvailable,
  isOfferActive,
}: {
  isFreeMemeExhausted: boolean;
  hasBalance: Partial<Record<PurchasableGroupTypes, boolean>>;
  isPokeProfilesAvailable: boolean;
  isOfferActive: boolean;
  isAiProfileAvailable: boolean;
}): NudgeProductItem[] => {
  const list: NudgeProductItem[] = [];
  const premiumBucket: NudgeProductItem = {
    title: 'Did he stand out? Impress with your opening move.',
    products: reorderWithPremiumPriority(
      [
        {
          key: 'COMPLIMENT',
          title: 'Compliments',
          icon: ICON_MAP['COMPLIMENT'],
        },
        { key: 'SUPERLIKE', title: 'Supervibes', icon: ICON_MAP['SUPERLIKE'] },
      ],
      hasBalance
    ),
    discountAvailable: false,
  };
  if (!isOfferActive) {
    list.push(premiumBucket);
  }
  // second bucket: Ai for profile
  if (isAiProfileAvailable) {
    list.push({
      title: 'Stuck on your dating profile? AI’s got you',
      products: reorderByBalance(
        [
          {
            key: 'AI_PROFILE_ASSISTANT',
            title: 'AI for profile',
            icon: ICON_MAP['AI_PROFILE_ASSISTANT'],
          },
        ],
        hasBalance
      ),
      discountAvailable: false,
    });
  }
  // third bucket: Poke
  if (isPokeProfilesAvailable) {
    list.push({
      title: 'Didn’t get a like back? Poke now.',
      products: reorderByBalance(
        [{ key: 'POKE', title: 'Poke', icon: ICON_MAP['POKE'] }],
        hasBalance
      ),
      discountAvailable: false,
    });
  }
  // third bucket: 2x profile
  if (isFreeMemeExhausted) {
    list.unshift({
      title: 'Want more vibing profiles? Unlock now!',
      products: [
        {
          key: 'TWO_X_MEMES',
          title: '2x profile',
          icon: ICON_MAP['TWO_X_MEMES'],
        },
      ],
      discountAvailable: false,
    });
  }

  // when offer active premium bucket always comes first
  if (isOfferActive) {
    return [premiumBucket, ...list.filter((s) => s.products.length > 0)];
  }
  return list.filter((s) => s.products.length > 0);
};

// ============================================================================================================ //
const SubscriptionBalanceNudges = ({
  offerType,
  onSuccess,
  showChip,
  discount,
  isOfferActive,
}: Props) => {
  const { data: initData } = useFetchInitData();
  const { data: userDetails } = useUserDetailsQuery({});
  const { data: availableItems } = useFetchAvailableItems();

  const hasPremium = useMemo(() => {
    return availableItems?.hasPremium ?? false;
  }, [availableItems?.hasPremium]);

  const premiumType = useMemo(() => {
    return availableItems?.premiumDetails?.groupType;
  }, [availableItems?.premiumDetails?.groupType]);

  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();

  const purchasedAnyItems = useMemo(() => {
    if (!availableItems) return false;
    if (availableItems.hasPremium) return true;
    if (isAiProfileLifetime) return true;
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
    ];
    return keys.some((key) => (availableItems.itemsAvailable?.[key] ?? 0) > 0);
  }, [availableItems, isAiProfileLifetime]);

  const isFreeMemeExhausted = useIsFreeMemeExhausted();
  const isMoreThan7Days =
    !!userDetails?.onboardingCompletedAt &&
    Date.now() - Date.parse(userDetails.onboardingCompletedAt) >
      constants.MS_IN_SEVEN_DAYS;

  const { data: pokeProfilesData } = useToPokeProfiles();
  const isPokeProfilesAvailable = useMemo(() => {
    const pokeData = pokeProfilesData?.suggestions ?? [];
    return pokeData.length > 0;
  }, [pokeProfilesData]);

  const { eligiblePlans, isShortcutMinPostsInteracted } =
    useShortcutConfigInfo();
  const isShortcutAvailable = useMemo(() => {
    return isShortcutMinPostsInteracted && eligiblePlans.length > 0;
  }, [eligiblePlans.length, isShortcutMinPostsInteracted]);

  const navigation = useNavigation<NavigationProp>();
  const onPressBucketItem = (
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
    navigateToPricing({ groupType: groupType });
  };

  const onSuccessAIPlans = useCallback(
    (type: string, label: string, didBuyAnything?: boolean) => {
      onSuccess?.(type, label, didBuyAnything, undefined);
    },
    [onSuccess]
  );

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
    [initData?.isMonetizationEnabled, navigation, onSuccess, onSuccessAIPlans]
  );

  const onPressPremiumCard = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Schmooze Premium',
      properties: {
        clicked_on: 'chip',
        offer_type: offerType,
      },
    });
    if (!initData?.isMonetizationEnabled) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      return;
    }
    navigation.navigate('UserPurchaseDetails');
  }, [offerType, initData?.isMonetizationEnabled, navigation]);

  const onPressFeatureItem = ({
    groupType,
  }: {
    groupType: PurchasableGroupTypes | '';
  }) => {
    if (!groupType) return;
    navigateToPricing({ groupType });
  };

  const renderPremiumItem = ({ item }: { item: PremiumListItem }) => {
    return (
      <Pressable
        key={item.key}
        style={styles.premiumListItem}
        onPress={() => onPressFeatureItem({ groupType: item.key })}
      >
        <LinearGradient
          colors={['#DBE9AB', '#C0D678', '#51A4AA']}
          style={styles.premiumItemBg}
        />
        <View
          style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
        >
          <LinearGradient
            colors={['#FFFFFF', '#DAFCFA', '#F8FEE7']}
            style={styles.premiumItemBg}
          />
          <FastImage
            resizeMode="contain"
            source={item.icon}
            style={[styles.premiumIcon, { aspectRatio: item.aspectRatio }]}
          />
        </View>
      </Pressable>
    );
  };

  const renderCoolFeatureItem = ({ item }: { item: CoolProductItem }) => {
    return item.variant === 'blue' ? (
      <Pressable
        key={item.key}
        style={styles.coolFeatureItem}
        onPress={() => onPressFeatureItem({ groupType: item.key })}
      >
        <LinearGradient
          colors={['#0E5E91', '#0D3B5C']}
          style={styles.bgGradient}
        />
        <StyledText style={styles.coolProductTitle}>{item.title}</StyledText>
      </Pressable>
    ) : (
      <Pressable
        key={item.key}
        style={styles.coolFeatureItem}
        onPress={() => onPressFeatureItem({ groupType: item.key })}
      >
        <FastImage
          resizeMode="contain"
          source={item.icon}
          style={styles.coolProductIcon}
        />
        <StyledText variant="b2-m">{item.title}</StyledText>
      </Pressable>
    );
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: NudgeProductItem;
    index: number;
  }) => {
    return (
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
    );
  };

  const isAiProfileAvailable = useMemo(() => {
    return !isAiProfileLifetime && aiProfileAssistantAvailable;
  }, [aiProfileAssistantAvailable, isAiProfileLifetime]);

  const hasBalance = useMemo<
    Partial<Record<PurchasableGroupTypes, boolean>>
  >(() => {
    if (!availableItems) return {};
    const itemsAvailable = availableItems.itemsAvailable;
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
      AI_PROFILE_ASSISTANT: false,
    };
  }, [availableItems]);

  const userMedia =
    userDetails && userDetails.userMedia.length > 0
      ? userDetails.userMedia[0].photoUrl
      : '';

  const maleList = getMaleList({
    isFreeMemeExhausted,
    isMoreThan7Days,
    hasBalance,
    isPokeProfilesAvailable,
    isShortcutAvailable,
    isOfferActive,
    userMedia,
    isAiProfileAvailable,
  });
  const femaleList = getFemaleList({
    isFreeMemeExhausted,
    hasBalance,
    isPokeProfilesAvailable,
    isOfferActive,
    isAiProfileAvailable,
  });

  const list = userDetails?.gender === 'Male' ? maleList : femaleList;

  const maleCoolFeaturesList: CoolProductItem[] = [
    {
      title: 'Poke',
      icon: ICON_MAP['POKE'],
      key: 'POKE',
    },
    isShortcutAvailable
      ? {
          title: 'Shortcuts',
          icon: ICON_MAP['SHORTCUT_PROFILE'],
          key: 'SHORTCUT_PROFILE',
        }
      : null,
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
    {
      title: 'See all',
      variant: 'blue',
      key: '',
    },
  ].filter(Boolean) as CoolProductItem[];

  const femaleCoolFeaturesList: CoolProductItem[] = [
    {
      title: 'Poke',
      icon: ICON_MAP['POKE'],
      key: 'POKE',
    },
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
    {
      title: 'See all',
      variant: 'blue',
      key: '',
    },
  ];
  const coolFeaturesList =
    userDetails?.gender === 'Male'
      ? maleCoolFeaturesList
      : femaleCoolFeaturesList;

  const SchmoozePremiumList: PremiumListItem[] = [
    {
      icon: PREMIUM_ICON_MAP['SUBSCRIPTION'],
      key: 'SUBSCRIPTION',
      aspectRatio: 3,
    },
    {
      icon: PREMIUM_ICON_MAP['SUBSCRIPTION_PLUS'],
      key: 'SUBSCRIPTION_PLUS',
      aspectRatio: 4,
    },
    {
      icon: PREMIUM_ICON_MAP['SUBSCRIPTION_VIP'],
      key: 'SUBSCRIPTION_VIP',
      aspectRatio: 3.72,
    },
  ];

  const chipsData = useMemo(() => {
    if (!availableItems) return [];
    const itemsAvailable = availableItems.itemsAvailable;
    const chips: PurchasedInfoItem[] = [
      {
        id: 0,
        groupType: 'POKE',
        count: Math.max(itemsAvailable.poke, 0),
        suffix: `Poke`,
        source: ICON_MAP['POKE'],
        isVisible: itemsAvailable.poke > 0,
      },
      {
        id: 1,
        groupType: 'BOOST_PROFILE',
        count: Math.max(itemsAvailable.boostProfile, 0),
        suffix: `Boost`,
        source: ICON_MAP['BOOST_PROFILE'],
        isVisible: itemsAvailable.boostProfile > 0,
      },
      {
        id: 2,
        groupType: 'SHORTCUT_PROFILE',
        count: Math.max(itemsAvailable.shortcutProfile, 0),
        suffix: `Shortcuts`,
        source: ICON_MAP['SHORTCUT_PROFILE'],
        isVisible: itemsAvailable.shortcutProfile > 0,
      },
      {
        id: 3,
        groupType: 'COMPLIMENT',
        count: Math.max(itemsAvailable.compliment, 0),
        suffix: `Compliment`,
        source: ICON_MAP['COMPLIMENT'],
        isVisible: itemsAvailable.compliment > 0 || hasPremium,
      },
      {
        id: 4,
        groupType: 'SUPERLIKE',
        count: Math.max(itemsAvailable.superlike, 0),
        suffix: `Supervibe`,
        source: ICON_MAP['SUPERLIKE'],
        isVisible: itemsAvailable.superlike > 0 || hasPremium,
      },
      {
        id: 5,
        groupType: 'TWO_X_MEMES',
        suffix: '2x profile',
        count: Math.max(itemsAvailable.twoXMemes, 0),
        source: ICON_MAP['TWO_X_MEMES'],
        isVisible: itemsAvailable.twoXMemes > 0,
      },
      {
        id: 6,
        groupType: 'READ_RECEIPT',
        suffix: `Read Receipt`,
        count: Math.max(itemsAvailable.readReceipt, 0),
        source: ICON_MAP['READ_RECEIPT'],
        isVisible: itemsAvailable.readReceipt > 0,
      },
      {
        id: 7,
        groupType: 'REMATCH',
        suffix: `Rematch`,
        count: Math.max(itemsAvailable.rematch, 0),
        source: ICON_MAP['REMATCH'],
        isVisible: itemsAvailable.rematch > 0,
      },
      {
        id: 8,
        groupType: 'AI_PROFILE_ASSISTANT',
        suffix: `Ai For Profile`,
        count: 99999,
        source: ICON_MAP['AI_MESSAGE'],
        isVisible: isAiProfileLifetime,
      },
      {
        id: 9,
        groupType: 'BOOST_PROFILE_1_DAY',
        suffix: `Boost`,
        count: Math.max(itemsAvailable.boostProfile1Day, 0),
        source: ICON_MAP['BOOST_PROFILE'],
        isVisible: itemsAvailable.boostProfile1Day > 0,
      },
      {
        id: 10,
        groupType: 'UNDO_SNOOZE',
        suffix: `Undo Snooze`,
        count: Math.max(itemsAvailable.undoSnooze, 0),
        source: ICON_MAP['UNDO_SNOOZE'],
        isVisible: itemsAvailable.undoSnooze > 0,
      },
      {
        id: 11,
        groupType: 'TRAVEL_PASS',
        suffix: `Travel Pass`,
        count: Math.max(itemsAvailable.travelPass, 0),
        source: ICON_MAP['TRAVEL_PASS'],
        isVisible: itemsAvailable.travelPass > 0,
      },
    ];
    if (itemsAvailable.aiCallSecond > 0 && initData?.aiCallStatus === 'PAID') {
      const minutes = Math.floor(itemsAvailable.aiCallSecond / 60);
      const seconds = itemsAvailable.aiCallSecond % 60;
      const formattedTime = `${String(minutes).padStart(2, '0')}:${String(
        seconds
      ).padStart(2, '0')}`;
      const minText = minutes > 1 ? 'mins' : 'min';
      chips.push({
        id: 13,
        groupType: 'AI_CALL_SECOND',
        suffix: `${minText} left`,
        count: formattedTime,
        source: ICON_MAP['AI_CALL_SECOND'],
        isVisible: itemsAvailable.aiCallSecond > 0,
      });
    }
    return chips;
  }, [availableItems, hasPremium, initData?.aiCallStatus, isAiProfileLifetime]);

  const onPressBalanceChip = (groupType: PurchasableGroupTypes) => {
    if (groupType === 'AI_PROFILE_ASSISTANT' || groupType === 'AI_CALL_SECOND')
      return;
    if (groupType === 'SHORTCUT_PROFILE' && !isShortcutAvailable) return;
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName:
        groupType === 'SHORTCUT_PROFILE' ? 'Shortcut' : groupType.toLowerCase(),
      properties: { clicked_on: 'Chip', groupType },
    });
    navigateToPricing({ groupType });
  };

  const renderProductChips = chipsData.map((chip) => (
    <Show key={chip.id} when={chip.isVisible}>
      <ProductChip
        conunt={chip.count}
        label={chip.suffix}
        source={chip.source}
        onPress={() => onPressBalanceChip(chip.groupType)}
      />
    </Show>
  ));
  const [scrollViewWidth, setScrollViewWidth] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [visibleCards, setVisibleCards] = useState<number[]>([]);
  const onViewableItemsChanged = useRef<
    ({
      viewableItems,
    }: {
      viewableItems: Array<ViewToken<NudgeProductItem>>;
    }) => void
  >(({ viewableItems }) => {
    const fullyVisible = viewableItems
      .filter((v) => v.index !== null)
      .map((v) => v.index as number);
    setVisibleCards(fullyVisible);
  }).current;

  const titleChip = hasPremium ? `YOU’RE A PREMIUM MEMBER` : `BALANCE`;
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
            <ScrollView
              horizontal
              scrollEnabled={contentWidth > scrollViewWidth}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                flexDirection: 'row',
                gap: dimensions[2],
                justifyContent:
                  contentWidth < scrollViewWidth ? 'center' : 'flex-start',
                width:
                  contentWidth < scrollViewWidth ? scrollViewWidth : undefined,
              }}
              onContentSizeChange={(w) => setContentWidth(w)}
              onLayout={(e) => setScrollViewWidth(e.nativeEvent.layout.width)}
            >
              {hasPremium ? (
                <PremiumChip
                  premiumType={premiumType}
                  onPress={onPressPremiumCard}
                />
              ) : null}
              {renderProductChips}
            </ScrollView>
          </View>
        </View>
      </Show>
      <View style={{ gap: 12 }}>
        <StyledText style={styles.title} variant="h4">
          Get Schmooze premium
        </StyledText>
        <FlatList
          horizontal
          contentContainerStyle={styles.listView}
          data={SchmoozePremiumList}
          keyExtractor={(_, i) => i.toString()}
          renderItem={renderPremiumItem}
          scrollEnabled={SchmoozePremiumList.length > 1}
          showsHorizontalScrollIndicator={false}
          viewabilityConfig={{ itemVisiblePercentThreshold: 100 }}
        />
      </View>
      <View style={{ gap: 12 }}>
        <StyledText style={styles.title} variant="h4">
          Cool features to purchase
        </StyledText>
        <FlatList
          horizontal
          contentContainerStyle={styles.listView}
          data={coolFeaturesList}
          keyExtractor={(_, i) => i.toString()}
          renderItem={renderCoolFeatureItem}
          scrollEnabled={coolFeaturesList.length > 1}
          showsHorizontalScrollIndicator={false}
          viewabilityConfig={{ itemVisiblePercentThreshold: 100 }}
        />
      </View>
      <View style={{ gap: 12 }}>
        <StyledText style={styles.title} variant="h4">
          {`${
            purchasedAnyItems
              ? 'Recommended for you'
              : 'Get best out of schmooze'
          }`}
        </StyledText>
        <FlatList
          horizontal
          contentContainerStyle={styles.listView}
          data={list}
          keyExtractor={(_, i) => i.toString()}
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

const NudgeCard = ({
  cardIndex,
  title,
  options,
  onPressChip,
  showChip = false,
  discount,
  discountAvailable,
  isSingleObject,
  isFullyVisible,
  isCombo = false,
  chipText,
}: NudgeCardProps) => {
  const scrollRef = useRef<ScrollView>(null);
  const discountText =
    discountAvailable && discount ? `${discount}% OFF` : undefined;
  const chipLabel = showChip ? discountText : chipText;

  const cardWidth = options.length > 1 ? dimensions[60] : dimensions[50];
  const chipCardWidth =
    isCombo || options.length > 1 ? dimensions[66] : dimensions[56];
  const baseWidth = chipLabel ? chipCardWidth : cardWidth;
  const fullWidth = screenWidth - dimensions[10];
  const cardStyle: StyleProp<ViewStyle> = [
    styles.nudgeCard,
    { width: isSingleObject ? fullWidth : baseWidth },
    chipLabel ? { left: -16 } : {},
  ];
  const [gradientWidth, setGradientWidth] = useState(0);

  return (
    <View
      style={{
        flexDirection: 'row',
        width: baseWidth + (chipLabel ? 22 : 0),
      }}
    >
      {chipLabel ? (
        <LinearGradient
          colors={['#0C6267', '#05252C']}
          style={styles.chipGradient}
          onLayout={(e) => setGradientWidth(e.nativeEvent.layout.height)}
        >
          <View style={[styles.chipInfo, { width: gradientWidth }]}>
            <Show when={discountText !== undefined && !chipText}>
              <PremiumIcon
                color={colors.common.white}
                size={14}
                strokeWidth={1.6}
              />
            </Show>
            <StyledText style={styles.chipText} variant="c1-m">
              {chipLabel}
            </StyledText>
          </View>
        </LinearGradient>
      ) : null}
      <Pressable
        style={cardStyle}
        onPress={() => onPressChip(options[0].key, true, options, cardIndex, 0)}
      >
        <StyledText
          style={{ color: colors.typography.onyx, paddingHorizontal: 12 }}
          variant="b2-m"
        >
          {title}
        </StyledText>
        <Show
          when={options.length > 1}
          fallback={
            <View style={styles.chipsWrapper}>
              <PurchasableChip
                option={options[0]}
                onPress={() =>
                  onPressChip(options[0].key, false, options, cardIndex, 0)
                }
              />
            </View>
          }
        >
          <ScrollView
            ref={scrollRef}
            horizontal
            bounces={false}
            contentContainerStyle={styles.chipsWrapper}
            scrollEnabled={isFullyVisible}
            scrollEventThrottle={16}
            showsHorizontalScrollIndicator={false}
          >
            {options.map((opt, index) => (
              <PurchasableChip
                key={opt.key}
                option={opt}
                onPress={() =>
                  onPressChip(opt.key, false, options, cardIndex, index)
                }
              />
            ))}
          </ScrollView>
        </Show>
      </Pressable>
    </View>
  );
};
const PurchasableChip = ({ option, onPress }: PurchasableChipProps) => (
  <Pressable style={styles.chipWrap} onPress={onPress}>
    {(option.images ?? []).length > 1 ? (
      <View style={{ flexDirection: 'row', width: 42 }}>
        <FastImage
          resizeMode="cover"
          source={option.images?.[0]}
          style={styles.boostIcon1}
        />
        <FastImage
          resizeMode="contain"
          source={option.images?.[1]}
          style={styles.boostIcon2}
        />
      </View>
    ) : (
      <FastImage
        resizeMode="contain"
        source={option.icon}
        style={option.key === 'TWO_X_MEMES' ? styles.twoXicon : styles.icon}
      />
    )}
    <Show when={option.title.length > 0}>
      <StyledText style={styles.chipTextColor} variant="h4">
        {option.title}
      </StyledText>
    </Show>
  </Pressable>
);

const ProductChip = ({ label, conunt, onPress, source }: ProductChipProps) => {
  return (
    <Pressable style={styles.productChipWrapper} onPress={onPress}>
      <FastImage
        resizeMode="contain"
        source={source}
        style={{ aspectRatio: 1, height: 16 }}
      />
      <StyledText style={{ color: colors.primary.yaleBlue }} variant="b-ultra">
        {typeof conunt === 'string' ? conunt : conunt === 99999 ? '∞' : conunt}
      </StyledText>
      <StyledText style={{ color: colors.typography.onyx }} variant="b2">
        {label}
      </StyledText>
    </Pressable>
  );
};

const PremiumChip = ({ onPress, premiumType }: PremiumChipProps) => {
  const { icon, title } = SUBSCRIPTION_CONFIG[premiumType ?? 'SUBSCRIPTION'];
  return (
    <Pressable style={styles.premiumChipWrap} onPress={onPress}>
      <FastImage
        resizeMode="contain"
        source={icon}
        style={styles.premiumImage}
      />
      <View style={styles.premiumChip}>
        <StyledText style={styles.premiumText}>{title}</StyledText>
        <ForwardIcon
          color={colors.primary.yaleBlue}
          size={14}
          strokeWidth={2}
        />
      </View>
    </Pressable>
  );
};

export default SubscriptionBalanceNudges;
