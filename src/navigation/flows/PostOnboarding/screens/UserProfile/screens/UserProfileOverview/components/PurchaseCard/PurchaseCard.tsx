import { AnalyticsManager, EventEnum } from '@managers';
import { Divider, Show, StyledText } from '@components';
import { Pressable, ScrollView, View } from 'react-native';
import { colors, newColors } from '@foundation';
import { useCallback, useMemo } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { NavigationProp } from '../../types';
import PremiumChip from '../PremiumChip';
import ProductChip from '../ProductChip';
import styles from './styles';
import { useFetchAvailableItems } from '@hooks';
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
        : `${data?.itemsAvailable.twoXMemes} days left`;

    const chips = [
      {
        id: 0,
        label: `${data.itemsAvailable.superlike} left`,
        source: require('@images/user-profile/SuperlikeCircle.webp'),
        groupType: 'SUPERLIKE',
        isVisible: data.itemsAvailable.superlike > 0,
      },
      {
        id: 1,
        label: `${data.itemsAvailable.compliment} left`,
        source: require('@images/user-profile/ThunderCircle.webp'),
        groupType: 'COMPLIMENT',
        isVisible: data.itemsAvailable.compliment > 0,
      },
      {
        id: 2,
        groupType: 'TWO_X_MEMES',
        label: twoXMemes,
        source: require('@images/user-profile/two-x-profile.webp'),
        isVisible: data.itemsAvailable.twoXMemes > 0,
      },
      {
        id: 3,
        groupType: 'READ_RECEIPT',
        label: `${data.itemsAvailable.readReceipt} left`,
        source: require('@images/common/read-receipt-icon.webp'),
        isVisible: data.itemsAvailable.readReceipt > 0,
      },
    ];
    return chips;
  }, [data]);

  const navigateToPricing = useCallback(
    (groupType) => {
      navigation.navigate('Monetization', {
        screen: 'Pricing',
        params: { groupType, isSwipeable: true, onSuccess: onSuccess },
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
    [navigation, onSuccess]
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
        {!hasPremium ? (
          <PremiumChip
            onPress={() => {
              navigation.navigate('Monetization', {
                screen: 'Pricing',
                params: { groupType: 'SUBSCRIPTION', isSwipeable: true },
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
            style={styles.managePremium}
            onPress={navigateToSubscriptionDetails}
          >
            <FastImage
              source={require('@images/common/premium-crown.webp')}
              style={styles.premiumIcon}
            />
            <StyledText style={{ color: colors.primary.yaleBlue }}>
              Manage Premium
            </StyledText>
          </Pressable>
        </>
      </Show>
    </View>
  );
};

export default PurchaseCard;
