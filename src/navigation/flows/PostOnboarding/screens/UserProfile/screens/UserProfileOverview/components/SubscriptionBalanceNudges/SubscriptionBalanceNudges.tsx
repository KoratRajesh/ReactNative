import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  View,
} from 'react-native';
import { ForwardIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import {
  useFetchAvailableItems,
  useIsFreeMemeExhausted,
  usePaginatedShortcutMatchQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './styles';
import { NudgeProductItem, PremiumItem } from '../../types';
import { ScrollView } from 'react-native-gesture-handler';
import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { ProductChipProps } from './types';
// import { PurchasableGroupTypes } from '@types';

// const ICON_MAP: Record<PurchasableGroupTypes, string> = {
//   BOOST_PROFILE: require('@images/common/boost.webp'),
//   COMPLIMENT: require('@images/common/compliment.webp'),
//   SUPERLIKE: require('@images/common/supervibe-s.webp'),
//   POKE: require('@images/common/poke.webp'),
//   SHORTCUT_PROFILE: require('@images/common/shortcut.webp'),
//   SUBSCRIPTION: require('@images/common/premium.webp'),
//   TWO_X_MEMES: require('@images/common/two-x-meme.webp'),
//   AI_MESSAGE: require('@images/common/schmooze-ai.webp'),
// };

// const PREMIUM_MAP: PremiumItem[] = () => {
//   return [
//     {
//       key: 'BOOST_PROFILE',
//       icon: ICON_MAP['BOOST_PROFILE'],
//       title: 'Boost',
//     },
//     {
//       key: 'POKE',
//       icon: ICON_MAP['POKE'],
//       title: 'Poke',
//     },
//     {
//       key: 'COMPLIMENT',
//       icon: ICON_MAP['COMPLIMENT'],
//       title: 'Compliments',
//     },
//     {
//       key: 'SUPERLIKE',
//       icon: ICON_MAP['SUPERLIKE'],
//       title: 'Supervibes',
//     },
//     {
//       key: 'SUBSCRIPTION',
//       icon: ICON_MAP['SUBSCRIPTION'],
//       title: 'Premium',
//       discountAvailable: true,
//     },
//     {
//       key: 'TWO_X_MEMES',
//       icon: ICON_MAP['TWO_X_MEMES'],
//       title: '2x profiles',
//     },
//   ];
// };

const SubscriptionBalanceNudges = () => {
  // const { data } = useFetchInitData();
  // const { mutate } = useInitDataMutation();

  // const { data: pokeProfilesData } = useToPokeProfiles();
  // const pokeProfiles = useMemo(
  //   () => pokeProfilesData?.suggestions,
  //   [pokeProfilesData]
  // );

  // Data fetching with optimized options
  const { data: availableItems } = useFetchAvailableItems();

  // const { data: profilesList } = usePaginatedShortcutMatchQuery();
  // const isShortcutAvailable = useMemo(
  //   () => profilesList?.pages?.at(-1)?.shortcutScreen !== undefined,
  //   [profilesList?.pages]
  // );

  // if (pokeProfiles?.length) //TODO: show when pokeProfiles available

  // useEffect(() => {
  //   const shortcutIndex = PREMIUM_MAP.findIndex(
  //     (item) => item.key === 'SHORTCUT_PROFILE'
  //   );
  //   if (isShortcutAvailable && shortcutIndex === -1) {
  //     PREMIUM_MAP.unshift({
  //       title: 'Shortcut',
  //       icon: require('@images/shortcut/purchase-shortcut.webp'),
  //       key: 'SHORTCUT_PROFILE',
  //     });
  //   } else if (!isShortcutAvailable && shortcutIndex !== -1) {
  //     PREMIUM_MAP.splice(shortcutIndex, 1);
  //   }
  // }, [PREMIUM_MAP, isShortcutAvailable]);

  // Memoized purchasedAnyItems
  const purchasedAnyItems = useMemo(() => {
    if (!availableItems) return false;
    if (availableItems.hasPremium) return true;
    const keys: (keyof typeof availableItems.itemsAvailable)[] = [
      'compliment',
      'superlike',
      'readReceipt',
      'shortcutProfile',
      'rematch',
      'twoXMemes',
      'poke',
      'boostProfile',
    ];
    return keys.some((key) => (availableItems.itemsAvailable?.[key] ?? 0) > 0);
  }, [availableItems]);

  // const premiumPuchased = useMemo(() => {
  //   return availableItems?.hasPremium;
  // }, [availableItems?.hasPremium]);
  // const pokeCount = useMemo(() => {
  //   return availableItems?.itemsAvailable?.poke;
  // }, [availableItems?.itemsAvailable?.poke]);

  const renderItem = ({ item }: { item: NudgeProductItem }) => {
    return (
      <NudgeCard
        key={item.title}
        options={item.products}
        title={item.title}
        userMedia={userMedia}
      />
    );
  };

  const isFreeMemeExhausted = useIsFreeMemeExhausted();
  const twoXNudge = isFreeMemeExhausted
    ? {
        title: 'Unlock more people that match your energy',
        products: [
          {
            key: 'TWO_X_MEMES',
            title: '2x profile',
            icon: require('@images/user-profile/ThunderCircle.webp'),
          },
          {
            key: 'SHORTCUT_PROFILE',
            title: 'Shortcut',
            icon: require('@images/shortcut/purchase-shortcut.webp'),
          },
        ],
      }
    : {};
  console.log(twoXNudge);
  const MaleList: NudgeProductItem[] = [
    {
      title: 'wanna impress? Do it with your opening move.',
      products: [
        {
          key: 'COMPLIMENT',
          icon: require('@images/user-profile/SuperlikeCircle.webp'),
          title: 'Compliments',
        },
        {
          key: 'SUPERLIKE',
          title: 'Supervibes',
          icon: require('@images/user-profile/SuperlikeCircle.webp'),
        },
        {
          key: 'SUBSCRIPTION',
          title: 'Premium',
          icon: require('@images/user-profile/PremiumCrown.webp'),
        },
      ],
    },
    {
      title: 'Getting ghosted? Make them notice you.',
      products: [
        {
          key: 'BOOST_PROFILE',
          title: 'Boost',
          icon: require('@images/poke/PokeWithBg.webp'),
        },
        {
          key: 'POKE',
          title: 'Poke',
          icon: require('@images/poke/PokeWithBg.webp'),
        },
      ],
    },
    {
      title: 'Unlock more people that match your energy',
      products: [
        {
          key: 'SHORTCUT_PROFILE',
          title: 'Shortcut',
          icon: require('@images/shortcut/purchase-shortcut.webp'),
        },
      ],
    },
  ];
  const FemaleList: NudgeProductItem[] = [
    {
      title: 'Did he stand out? Impress with your opening move.',
      products: [
        {
          key: 'COMPLIMENT',
          title: 'Compliments',
          icon: require('@images/user-profile/ThunderCircle.webp'),
        },
        {
          key: 'SUPERLIKE',
          title: 'Supervibes',
          icon: require('@images/user-profile/SuperlikeCircle.webp'),
        },
        {
          key: 'SUBSCRIPTION',
          title: 'Premium',
          icon: require('@images/user-profile/PremiumCrown.webp'),
        },
      ],
    },
    {
      title: 'Didn’t get a like back? Poke now.',
      products: [
        {
          key: 'POKE',
          title: 'Poke',
          icon: require('@images/poke/PokeWithBg.webp'),
        },
      ],
    },
  ];

  const { data: userDetails } = useUserDetailsQuery({});

  const isMoreThan7Days =
    !!userDetails?.onboardingCompletedAt &&
    Date.now() - Date.parse(userDetails.onboardingCompletedAt) >
      7 * 24 * 60 * 60 * 1000;
  console.log('=====> More than 7 days:', isMoreThan7Days);

  const list = userDetails?.gender === 'Female' ? FemaleList : MaleList;
  const userMedia =
    userDetails && userDetails.userMedia.length > 0
      ? userDetails.userMedia[0].photoUrl
      : '';

  // const onPressPremiumCard = useCallback(
  // () => {
  // AnalyticsManager.logEvent({
  //   eventType: EventEnum.MyProfileScreen,
  //   eventName: 'Schmooze Premium',
  //   properties: {
  //     'clicked on': 'chip',
  //     offer_type: offerType,
  //   },
  // });
  // AnalyticsManager.logEvent({
  //   eventType: EventEnum.MyProfileScreen,
  //   eventName: 'Schmooze Premium',
  //   properties: { clicked_on: 'Card' },
  // });
  // if (!initData?.isMonetizationEnabled) {
  //   Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  //   return;
  // }
  // if (availableItems?.hasPremium) {
  //   navigation.navigate('UserPurchaseDetails');
  // } else {
  //   navigateToPricing('SUBSCRIPTION');
  // }
  // },
  // [
  // offerType,
  // initData?.isMonetizationEnabled,
  // availableItems?.hasPremium,
  // navigation,
  // navigateToPricing,
  // ]
  // );

  const onPaymentSuccess = useCallback(() =>
    // groupType: PurchasableGroupTypes | '',
    // label: string,
    // didBuySomething: boolean
    {
      // if (didBuySomething) {
      //   setType(groupType);
      //   setInvoiceTitle(label);
      //   setIsInvoiceModalVisible(true);
      // }
    }, []);

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title} variant="h4">
        Schmooze subscription
      </StyledText>
      <Show when={purchasedAnyItems}>
        <View style={styles.purchasedInfoWrap}>
          <ScrollView
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              // paddingHorizontal: dimensions[5],
              minWidth: '100%',
            }}
          >
            <PurchaseCard
              // navigateToSubscriptionDetails={onPressPremiumCard}
              onSuccess={onPaymentSuccess}
            />
          </ScrollView>
        </View>
      </Show>
      <FlatList
        horizontal
        contentContainerStyle={styles.listView}
        data={list}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
};

const NudgeCard = ({
  title,
  userMedia,
  options,
}: {
  title: string;
  userMedia: string;
  options: PremiumItem[];
}) => {
  const onPressChip = () => {
    // handle action here
  };

  const scrollRef = useRef<ScrollView>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const scrollX = useRef(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (autoScroll && contentWidth > containerWidth) {
      interval = setInterval(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTo({
            x: scrollX.current + 2,
            animated: false,
          });
          scrollX.current += 2;
          if (scrollX.current >= contentWidth - containerWidth) {
            clearInterval(interval);
            setAutoScroll(false);
          }
        }
      }, 30);
    }

    return () => clearInterval(interval);
  }, [autoScroll, contentWidth, containerWidth]);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollX.current = event.nativeEvent.contentOffset.x;
  };

  const handleUserTouch = () => {
    setAutoScroll(false);
  };

  return (
    <View
      style={[
        styles.nudgeCard,
        { width: options.length > 1 ? dimensions[60] : dimensions[50] },
      ]}
      onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
    >
      <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
        {title}
      </StyledText>
      <Show
        when={options.length > 1}
        fallback={
          <View style={styles.chipsWrapper}>
            <PurchasableChip
              option={options[0]}
              userMedia={userMedia}
              onPress={onPressChip}
            />
          </View>
        }
      >
        <ScrollView
          ref={scrollRef}
          horizontal
          bounces={false}
          contentContainerStyle={styles.chipsWrapper}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          onContentSizeChange={(w) => setContentWidth(w)}
          onMomentumScrollBegin={handleUserTouch}
          onScroll={handleScroll}
          onScrollBeginDrag={handleUserTouch}
          onTouchStart={handleUserTouch}
        >
          {options.map((opt) => (
            <PurchasableChip
              key={opt.key}
              option={opt}
              userMedia={userMedia}
              onPress={onPressChip}
            />
          ))}
        </ScrollView>
      </Show>
    </View>
  );
};
const PurchasableChip = ({
  option,
  userMedia,
  onPress,
}: {
  option: PremiumItem;
  userMedia: string;
  onPress: () => void;
}) => (
  <Pressable style={styles.chipWrap} onPress={onPress}>
    {option.key === 'BOOST_PROFILE' ? (
      <View style={{ flexDirection: 'row', width: 42 }}>
        <FastImage
          resizeMode="cover"
          source={{ uri: userMedia }}
          style={styles.boostIcon1}
        />
        <FastImage
          resizeMode="contain"
          source={option.icon}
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
    <StyledText style={styles.chipTextColor} variant="h4">
      {option.title}
    </StyledText>
  </Pressable>
);

const PurchaseCard = ({ onSuccess }) => {
  const { data } = useFetchAvailableItems();
  const hasPremium = data?.hasPremium;

  const navigation = useNavigation<NavigationProp>();
  const chipsData = useMemo(() => {
    if (!data) return [];

    const twoXMemes =
      data.itemsAllocated.twoXMemes == 99999
        ? 'Everyday'
        : data.itemsAvailable.twoXMemes == 1
        ? 'Ends today'
        : `${Math.max(data?.itemsAvailable.twoXMemes, 0)} days left`;

    const chips = [
      {
        id: 0,
        groupType: 'POKE',
        count: Math.max(data.itemsAvailable.poke, 0),
        label: `Poke`,
        source: require('@images/poke/poke.webp'),
        isVisible: !hasPremium && data.itemsAvailable.poke > 0,
      },
      {
        id: 1,
        groupType: 'BOOST_PROFILE',
        count: Math.max(data.itemsAvailable.boostProfile, 0),
        label: `left`,
        source: require('@images/profile-boost/profile-boost-icon.webp'),
        isVisible: data.itemsAvailable.boostProfile > 0,
      },
      {
        id: 2,
        groupType: 'SHORTCUT_PROFILE',
        count: Math.max(data.itemsAvailable.shortcutProfile, 0),
        label: `left`,
        source: require('@images/shortcut/purchase-shortcut.webp'),
        isVisible: data.itemsAvailable.shortcutProfile > 0,
      },
      {
        id: 3,
        groupType: 'COMPLIMENT',
        count: Math.max(data.itemsAvailable.compliment, 0),
        label: `Compliment`,
        source: require('@images/user-profile/ThunderCircle.webp'),
        isVisible: data.itemsAvailable.compliment > 0 || hasPremium,
      },
      {
        id: 4,
        groupType: 'SUPERLIKE',
        count: Math.max(data.itemsAvailable.superlike, 0),
        label: `left`,
        source: require('@images/user-profile/SuperlikeCircle.webp'),
        isVisible: data.itemsAvailable.superlike > 0 || hasPremium,
      },
      {
        id: 5,
        groupType: 'TWO_X_MEMES',
        label: twoXMemes,
        count: Math.max(data.itemsAvailable.twoXMemes, 0),
        source: require('@images/match-recommendation-screen/two-x-profile.webp'),
        isVisible: data.itemsAvailable.twoXMemes > 0,
      },
      {
        id: 4,
        groupType: 'READ_RECEIPT',
        label: `left`,
        count: Math.max(data.itemsAvailable.readReceipt, 0),
        source: require('@images/common/read-receipt-icon.webp'),
        isVisible: data.itemsAvailable.readReceipt > 0,
      },
      {
        id: 5,
        groupType: 'REMATCH',
        label: `left`,
        count: Math.max(data.itemsAvailable.rematch, 0),
        source: require('@images/common/re-match.webp'),
        isVisible: data.itemsAvailable.rematch > 0,
      },
    ];
    return chips;
  }, [data, hasPremium]);

  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const isShortcutAvailable = useMemo(
    () => profilesList?.pages?.at(-1)?.shortcutScreen !== undefined,
    [profilesList?.pages]
  );

  const navigateToPricing = useCallback(
    (groupType) => {
      if (groupType === 'SHORTCUT_PROFILE' && !isShortcutAvailable) return;
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType,
          isSwipeable: true,
          onSuccess: onSuccess,
          source: 'Profile Landing Page',
        },
      });

      AnalyticsManager.logEvent({
        eventType: EventEnum.MyProfileScreen,
        eventName: groupType.toLowerCase(),
        properties: {
          clicked_on: 'Chip',
          groupType,
        },
      });
    },
    [isShortcutAvailable, navigation, onSuccess]
  );

  const renderProductChips = chipsData.map((chip) => (
    <Show key={chip.id} when={chip.isVisible ?? false}>
      <ProductChip
        conunt={chip.count}
        label={chip.label}
        source={chip.source}
        onPress={() => navigateToPricing(chip.groupType)}
      />
    </Show>
  ));

  const [contentWidth, setContentWidth] = useState(0);
  const { width: screenWidth } = Dimensions.get('window');

  return (
    <View>
      <ScrollView
        horizontal
        // contentContainerStyle={styles.scrollWrapper}
        showsHorizontalScrollIndicator={false}
        // style={{ alignSelf: 'center' }}
        contentContainerStyle={[
          styles.scrollWrapper,
          contentWidth < screenWidth - 60 && {
            justifyContent: 'center', // center only if smaller
          },
        ]}
        onContentSizeChange={(w) => setContentWidth(w)}
      >
        {/* {isShortcutAvailable &&
        (data?.itemsAvailable.shortcutProfile ?? 0) === 0 ? (
          <PremiumChip
            onPress={() => {
              navigation.navigate('Monetization', {
                screen: 'Pricing',
                params: {
                  groupType: 'SHORTCUT_PROFILE',
                  isSwipeable: false,
                  source: 'Profile Landing Page',
                },
              });
            }}
          />
        ) : null}
        {!hasPremium ? (
          <PremiumChip
            onPress={() => {
              navigation.navigate('Monetization', {
                screen: 'Pricing',
                params: {
                  groupType: 'SUBSCRIPTION',
                  isSwipeable: true,
                  source: 'Profile Landing Page',
                  onSuccess: onSuccess,
                },
              });
            }}
          />
        ) : null} */}
        {hasPremium ? <PremiumChip onPress={() => {}} /> : null}
        {renderProductChips}
      </ScrollView>
    </View>
  );
};

const ProductChip = ({ label, conunt, onPress, source }: ProductChipProps) => {
  return (
    <Pressable style={styles.productChipWrapper} onPress={onPress}>
      <FastImage
        resizeMode="contain"
        source={source}
        style={{ aspectRatio: 1, height: 16 }}
      />
      <StyledText style={{ color: colors.primary.yaleBlue }} variant="b-ultra">
        {conunt}
      </StyledText>
      <StyledText style={{ color: colors.typography.onyx }} variant="b2">
        {label}
      </StyledText>
    </Pressable>
  );
};

const PremiumChip = ({ onPress }) => {
  return (
    <Pressable style={styles.premiumChipWrap} onPress={onPress}>
      <FastImage
        source={require('@images/user-profile/StarCrown.webp')}
        style={{ aspectRatio: 1, width: 16 }}
      />
      <View style={{ gap: 2, flexDirection: 'row', alignItems: 'center' }}>
        <StyledText
          style={{
            color: colors.primary.yaleBlue,
          }}
        >
          {`Premium`}
        </StyledText>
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
