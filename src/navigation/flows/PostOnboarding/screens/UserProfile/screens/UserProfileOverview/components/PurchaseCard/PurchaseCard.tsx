import { ArrowIcon, Show, TextButton } from '@components';
import { colors } from '@foundation';
import { useFetchAvailableItems } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { Dimensions } from 'react-native';
import FastImage from 'react-native-fast-image';
import { NavigationProp } from '../../types';
import PremiumChip from '../PremiumChip';
import ProductChip from '../ProductChip';

const PurchaseCard = ({ navigateToSubscriptionDetails, onSuccess }) => {
  const { data } = useFetchAvailableItems();

  const hasPremium = data?.hasPremium;

  const navigation = useNavigation<NavigationProp>();
  const chipsData = useMemo(() => {
    if (data) {
      console.log('data', data.itemsAvailable);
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
          source: require('@images/user-profile/2xMeme.webp'),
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
    } else {
      return [];
    }
  }, [data]);
  const navigateToPricing = (groupType) => {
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
  return hasPremium ? (
    <View
      style={{
        alignSelf: 'center',
        padding: 12,
        backgroundColor: colors.paleBlue,
        width: Dimensions.get('screen').width - 40,
        marginTop: 12,
        borderRadius: 16,
        flex: 1,
        gap: 8,
        justifyContent: 'center',
        alignContent: 'center',
      }}
    >
      {/* <StyledText
        variant="c1-m"
        style={{
          textAlign: 'center',
          color: colors.blueTypo,
        }}
      >
        You are a premium user
      </StyledText> */}
      <View
        style={{
          alignSelf: 'center',
          flexDirection: 'row',
          gap: 4,
        }}
      >
        <FastImage
          resizeMode="contain"
          source={require('@images/common/premium-crown.webp')}
          style={{
            width: 20,
            height: '100%',
          }}
        />
        <TextButton
          icon={<ArrowIcon size={12} />}
          label="You are a premium user"
          size="md"
          onPress={navigateToSubscriptionDetails}
        />
      </View>
      <View
        style={{
          flexDirection: 'row',
          gap: 8,
          justifyContent: 'center',
          alignContent: 'center',
        }}
      >
        {renderProductChips}
      </View>
    </View>
  ) : (
    <ScrollView
      horizontal
      scrollEnabled={!hasPremium}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{
        gap: 8,
        paddingVertical: 12,
        justifyContent: 'center',
        flexGrow: 1,
        // width: '100%',
        paddingLeft: hasPremium ? 4 : 8,
        paddingRight: hasPremium ? 4 : 20,
      }}
      style={{
        flexDirection: 'row',
        alignSelf: 'center',
        padding: 4,
        backgroundColor: colors.paleBlue,
        width: Dimensions.get('screen').width - 40,
        marginTop: 12,
        borderRadius: 12,
        flex: 1,
      }}
    >
      {!hasPremium ? (
        <PremiumChip
          onPress={() => {
            navigateToPricing('SUBSCRIPTION');
          }}
        />
      ) : null}
      {renderProductChips}
    </ScrollView>
  );
};

export default PurchaseCard;
