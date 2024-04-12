import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import PremiumCard from '../PremiumCard';
import styles from './styles';

import type { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
import ConsumableCard from '../ConsumableCard';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import PriceCard from '../PriceCard';

const selectionText = {
  SUBSCRIPTION: 'Select a subscription',
  SUPERLIKE: 'Select quantity',
  COMPLIMENT: 'Select quantity',
  TWO_X_MEMES: 'Select days',
};
const PricingItem = ({
  sku,
  setHeight,
  setButtonLabel,
  selectedState,
}: Props) => {
  const baseplans = sku.flatMap((item) => item.baseplans);
  //   const { data: referralData } = useFetchReferralCard();

  const isFree =
    sku.filter((item) => item.availableOn === 'FREE_PREMIUM').length > 0;

  const type = sku[0].type;
  const groupType = sku[0].groupType;
  const gradientColors =
    groupType === 'SUBSCRIPTION'
      ? ['#E1F5A2', '#8DCFA3']
      : ['#CDE7F9', '#9FD2F4'];

  const { top } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[24]),
    paddingBottom: 40,
  };

  const renderedPlans = baseplans.map((item) => {
    const isItemSelected = selectedState.some((plan) => plan.id === item.id);

    return (
      <PriceCard
        key={item.id}
        isSelected={isItemSelected}
        plan={item}
        type={type}
        setButtonLabel={(plan, label) => {
          setButtonLabel(
            plan,
            label,
            sku.filter((item) => item.skuId === plan.skuId)[0]
          );
        }}
      />
    );
  });

  return (
    <>
      <LinearGradient
        colors={gradientColors}
        style={[styles.header, wrapperStyles]}
        onLayout={(event) => {
          setHeight(event.nativeEvent.layout.height);
        }}
      >
        <Show
          fallback={<ConsumableCard groupType={groupType} isFree={isFree} />}
          when={groupType === 'SUBSCRIPTION'}
        >
          <PremiumCard />
        </Show>
      </LinearGradient>
      <View style={styles.innerWrapper}>
        <StyledText variant="h4">
          {baseplans.filter((item) => item.price === 0).length > 0
            ? 'Win premium perks'
            : selectionText[groupType]}
        </StyledText>
        <ScrollView
          bounces
          horizontal
          contentContainerStyle={styles.pricingWrapper}
          showsHorizontalScrollIndicator={false}
        >
          {renderedPlans}
        </ScrollView>
        {baseplans.filter((item) => item.price === 0).length > 0 ? (
          <View style={styles.inviteWrapper}>
            <FastImage
              resizeMode="contain"
              source={require('@images/common/referFriends.webp')}
              style={{
                height: 80,
                width: 80,
              }}
            />
            <StyledText
              variant="b1-m"
              style={{
                textAlign: 'center',
                color: colors.onyxBlue,
              }}
            >
              {sku[0].cardMeta?.text}
            </StyledText>
          </View>
        ) : null}
      </View>
    </>
  );
};

export default PricingItem;
