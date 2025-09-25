import { FlatList, Pressable, View } from 'react-native';
import { Divider, Show, StyledText } from '@components';
import { colors, newColors } from '@foundation';
import {
  useFetchAvailableItems,
  // useFetchInitData,
  // useInitDataMutation,
  usePaginatedShortcutMatchQuery,
  useToPokeProfiles,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useMemo } from 'react';
import styles from './styles';
import { PremiumItem } from '../../types';
import { ScrollView } from 'react-native-gesture-handler';
import FastImage from '@d11/react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
import { ProductChipProps } from './types';

const SubscriptionBalanceNudges = () => {
  // const { data } = useFetchInitData();
  // const { mutate } = useInitDataMutation();

  const { data: pokeProfilesData } = useToPokeProfiles();
  const pokeProfiles = useMemo(
    () => pokeProfilesData?.suggestions,
    [pokeProfilesData]
  );

  // Data fetching with optimized options
  const { data: availableItems } = useFetchAvailableItems();

  const { data: profilesList } = usePaginatedShortcutMatchQuery();
  const isShortcutAvailable = useMemo(
    () => profilesList?.pages?.at(-1)?.shortcutScreen !== undefined,
    [profilesList?.pages]
  );

  const PREMIUM_MAP: PremiumItem[] = useMemo(() => {
    if (pokeProfiles?.length) {
      return [
        {
          icon: require('@images/profile-boost/profile-boost-icon.webp'),
          key: 'BOOST_PROFILE',
          title: 'Boost',
        },
        {
          icon: require('@images/poke/PokeWithBg.webp'),
          key: 'POKE',
          title: 'Poke',
        },
        {
          icon: require('@images/user-profile/ThunderCircle.webp'),
          key: 'COMPLIMENT',
          title: 'Compliments',
        },
        {
          title: 'Supervibes',
          icon: require('@images/user-profile/SuperlikeCircle.webp'),
          key: 'SUPERLIKE',
        },
        {
          title: 'Premium',
          icon: require('@images/user-profile/PremiumCrown.webp'),
          key: 'SUBSCRIPTION',
          discountAvailable: true,
        },
        {
          icon: require('@images/match-recommendation-screen/two-x-profile.webp'),
          key: 'TWO_X_MEMES',
          title: '2x profiles',
        },
      ];
    } else {
      return [
        {
          icon: require('@images/profile-boost/profile-boost-icon.webp'),
          key: 'BOOST_PROFILE',
          title: 'Boost',
        },
        {
          icon: require('@images/user-profile/ThunderCircle.webp'),
          key: 'COMPLIMENT',
          title: 'Compliments',
        },
        {
          title: 'Supervibes',
          icon: require('@images/user-profile/SuperlikeCircle.webp'),
          key: 'SUPERLIKE',
        },
        {
          title: 'Premium',
          icon: require('@images/user-profile/PremiumCrown.webp'),
          key: 'SUBSCRIPTION',
          discountAvailable: true,
        },
        {
          icon: require('@images/match-recommendation-screen/two-x-profile.webp'),
          key: 'TWO_X_MEMES',
          title: '2x profiles',
        },
      ];
    }
  }, [pokeProfiles?.length]);

  useEffect(() => {
    const shortcutIndex = PREMIUM_MAP.findIndex(
      (item) => item.key === 'SHORTCUT_PROFILE'
    );
    if (isShortcutAvailable && shortcutIndex === -1) {
      PREMIUM_MAP.unshift({
        title: 'Shortcut',
        icon: require('@images/shortcut/purchase-shortcut.webp'),
        key: 'SHORTCUT_PROFILE',
      });
    } else if (!isShortcutAvailable && shortcutIndex !== -1) {
      PREMIUM_MAP.splice(shortcutIndex, 1);
    }
  }, [PREMIUM_MAP, isShortcutAvailable]);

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

  const renderItem = ({ item, index }) => {
    return (
      <NudgeCard
        key={item.title}
        index={index}
        title={item}
        userMedia={userMedia}
      />
    );
  };

  const MaleList = [
    'Schmooze AI help you in chat ideas',
    'Everyday, value to impress a profile which caught your eye.',
    'Skip meme & unlock top curated & potential profiles',
  ];
  const FemaleList = [
    'Everyday, value to impress a profile which caught your eye.',
    'Schmooze AI help you in chat ideas',
    'Skip meme & unlock top curated & potential profiles',
  ];

  const { data: userDetails } = useUserDetailsQuery({});
  const list = userDetails?.gender === 'Female' ? FemaleList : MaleList;
  const userMedia =
    userDetails && userDetails.userMedia.length > 0
      ? userDetails.userMedia[0].photoUrl
      : '';

  const onPressPremiumCard = useCallback(
    () => {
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
    },
    [
      // offerType,
      // initData?.isMonetizationEnabled,
      // availableItems?.hasPremium,
      // navigation,
      // navigateToPricing,
    ]
  );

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
              navigateToSubscriptionDetails={onPressPremiumCard}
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
  index,
  userMedia,
}: {
  title: string;
  index: number;
  userMedia: string;
}) => {
  const options = useMemo<PremiumItem[]>(() => {
    return index % 2
      ? [
          {
            key: 'TWO_X_MEMES',
            title: '2x profile',
            icon: require('@images/match-recommendation-screen/two-x-profile.webp'),
          },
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
        ]
      : [
          {
            key: 'BOOST_PROFILE',
            title: 'Profile boost',
            icon: require('@images/profile-boost/profile-boost-icon.webp'),
          },
          {
            key: 'SUPERLIKE',
            title: 'Supervibes',
            icon: require('@images/user-profile/SuperlikeCircle.webp'),
          },
        ];
  }, [index]);

  const onPressChip = () => {
    // handle action here
  };

  return (
    <View style={styles.nudgeCard}>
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
          horizontal
          bounces={false}
          contentContainerStyle={styles.chipsWrapper}
          showsHorizontalScrollIndicator={false}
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

const PurchaseCard = ({ navigateToSubscriptionDetails, onSuccess }) => {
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
        id: 6,
        groupType: 'POKE',
        label: `${Math.max(data.itemsAvailable.poke, 0)} left`,
        source: require('@images/poke/poke.webp'),
        isVisible: !hasPremium && data.itemsAvailable.poke > 0,
      },
      {
        id: 7,
        groupType: 'BOOST_PROFILE',
        label: `${Math.max(data.itemsAvailable.boostProfile, 0)} left`,
        source: require('@images/profile-boost/profile-boost-icon.webp'),
        isVisible: data.itemsAvailable.boostProfile > 0,
      },
      {
        id: 0,
        groupType: 'SHORTCUT_PROFILE',
        label: `${Math.max(data.itemsAvailable.shortcutProfile, 0)} left`,
        source: require('@images/shortcut/purchase-shortcut.webp'),
        isVisible: data.itemsAvailable.shortcutProfile > 0,
      },
      {
        id: 1,
        label: `${Math.max(data.itemsAvailable.compliment, 0)} left`,
        source: require('@images/user-profile/ThunderCircle.webp'),
        groupType: 'COMPLIMENT',
        isVisible: data.itemsAvailable.compliment > 0 || hasPremium,
      },
      {
        id: 2,
        label: `${Math.max(data.itemsAvailable.superlike, 0)} left`,
        source: require('@images/user-profile/SuperlikeCircle.webp'),
        groupType: 'SUPERLIKE',
        isVisible: data.itemsAvailable.superlike > 0 || hasPremium,
      },
      {
        id: 3,
        groupType: 'TWO_X_MEMES',
        label: twoXMemes,
        source: require('@images/match-recommendation-screen/two-x-profile.webp'),
        isVisible: data.itemsAvailable.twoXMemes > 0,
      },
      {
        id: 4,
        groupType: 'READ_RECEIPT',
        label: `${Math.max(data.itemsAvailable.readReceipt, 0)} left`,
        source: require('@images/common/read-receipt-icon.webp'),
        isVisible: data.itemsAvailable.readReceipt > 0,
      },
      {
        id: 5,
        groupType: 'REMATCH',
        label: `${Math.max(data.itemsAvailable.rematch, 0)} left`,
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
        label={chip.label}
        source={chip.source}
        onPress={() => navigateToPricing(chip.groupType)}
      />
    </Show>
  ));

  return (
    <View>
      <ScrollView
        horizontal
        contentContainerStyle={styles.scrollWrapper}
        showsHorizontalScrollIndicator={false}
        style={{ alignSelf: 'center' }}
      >
        {isShortcutAvailable &&
        (data?.itemsAvailable.shortcutProfile ?? 0) === 0 ? (
          <PremiumChip
            forShortcut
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
            forShortcut={false}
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
        ) : null}
        {renderProductChips}
      </ScrollView>
      <Show when={!!hasPremium}>
        <>
          <Divider color={newColors.divider.dividerWhiteDiv} />
          <Pressable
            style={styles.managePremiumWrap}
            onPress={navigateToSubscriptionDetails}
          >
            <View style={styles.managePremium}>
              <FastImage
                source={require('@images/user-profile/premium.webp')}
                style={styles.premiumIcon}
              />
              <StyledText style={{ color: colors.primary.yaleBlue }}>
                Manage Premium
              </StyledText>
            </View>
          </Pressable>
        </>
      </Show>
    </View>
  );
};

const ProductChip = ({ label, onPress, source }: ProductChipProps) => {
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <FastImage
        resizeMode="contain"
        source={source}
        style={{ aspectRatio: 1, height: 16 }}
      />
      <StyledText variant="b2-m">{label}</StyledText>
    </Pressable>
  );
};

const PremiumChip = ({ onPress, forShortcut }) => {
  return (
    <Pressable style={{ justifyContent: 'center' }} onPress={onPress}>
      <FastImage
        source={
          forShortcut
            ? require('@images/shortcut/purchase-chip.webp')
            : require('@images/common/golden-crown.webp')
        }
        style={{
          height: 16,
          width: 16,
        }}
      />
      <StyledText
        variant="b2-m"
        style={{
          color: colors.common.white,
        }}
      >
        {forShortcut ? `Shortcut` : `Get Premium`}
      </StyledText>
    </Pressable>
  );
};

export default SubscriptionBalanceNudges;
