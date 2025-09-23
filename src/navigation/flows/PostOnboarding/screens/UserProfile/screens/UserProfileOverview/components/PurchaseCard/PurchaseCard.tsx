import { AnalyticsManager, EventEnum } from '@managers';
import { Divider, Show, StyledText } from '@components';
import { Pressable, ScrollView, View } from 'react-native';
import { colors, newColors } from '@foundation';
import { useCallback, useMemo } from 'react';
import { useFetchAvailableItems, usePaginatedShortcutMatchQuery } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { NavigationProp } from '../../types';
import PremiumChip from '../PremiumChip';
import ProductChip from '../ProductChip';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';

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
    <Show key={chip.id} when={chip.isVisible}>
      <ProductChip
        label={chip.label}
        source={chip.source}
        onPress={() => navigateToPricing(chip.groupType)}
      />
    </Show>
  ));

  return (
    <View style={styles.wrapper}>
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

export default PurchaseCard;
