import { Show } from '@components';
import { colors } from '@foundation';
import { useFetchAvailableItems } from '@hooks';
import { useNavigation } from '@react-navigation/native';
import { useMemo } from 'react';
import { ScrollView } from 'react-native';
import { Dimensions, View } from 'react-native';
import { NavigationProp } from '../../types';
import PremiumChip from '../PremiumChip';
import ProductChip from '../ProductChip';

const PurchaseCard = () => {
  const { data } = useFetchAvailableItems();

  const hasPremium = data?.hasPremium;

  const navigation = useNavigation<NavigationProp>();
  const chipsData = useMemo(() => {
    if (data) {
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
          isVisible: data.itemsAvailable.superlike >= 0,
        },
        {
          id: 1,
          label: `${data.itemsAvailable.compliment} left`,
          source: require('@images/user-profile/ThunderCircle.webp'),
          groupType: 'COMPLIMENT',
          isVisible: data.itemsAvailable.compliment >= 0,
        },
        {
          id: 2,
          groupType: 'TWO_X_MEMES',
          label: twoXMemes,
          source: require('@images/user-profile/2xMeme.webp'),
          isVisible: data.itemsAvailable.twoXMemes == 0,
        },
      ];
      return chips;
    } else {
      return [];
    }
  }, [data]);
  const navigateToPricing = (groupType) => {
    navigation.navigate('Monetization', {
      screen: 'Pricing',
      params: { groupType, isSwipeable: false },
    });

    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MyProfileScreen,
    //   eventName: groupType.toLowerCase(),
    //   properties: {
    //     clicked_on: 'Chip',
    //     groupType,
    //   },
    // });
  };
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
    <ScrollView
      horizontal
      style={{
        flexDirection: 'row',
        alignSelf: 'center',
        padding: 4,
        backgroundColor: colors.paleBlue,
        width: Dimensions.get('screen').width - 40,
        marginTop: 12,
        marginBottom: 12,
        borderRadius: 12,
        flex: 1,
        // justifyContent: 'center',
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
          flex: 1,
          backgroundColor: colors.red,
        }}
      >
        {hasPremium ? <PremiumChip /> : null}
        {renderProductChips}
      </View>
    </ScrollView>
  );
};

export default PurchaseCard;
