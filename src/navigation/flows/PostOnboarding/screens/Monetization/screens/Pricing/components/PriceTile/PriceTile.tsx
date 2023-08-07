import { View } from 'react-native';

import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { Image } from 'expo-image';
import type { Props } from './types';

const PriceTile = ({ plan, type }: Props) => {
  const isConsumable = type === 'CONSUMABLE';

  return (
    <View style={styles.priceTile}>
      <Show when={plan.isPopular}>
        <View style={styles.popularWrapper}>
          <PopularChip />
        </View>
      </Show>
      <View style={{ flexDirection: 'row', gap: 12, alignSelf: 'center' }}>
        <Show
          when={!isConsumable}
          fallback={
            <>
              <StyledText style={{ color: colors.black }} variant="h1">
                {plan.items[0].itemLimit}
              </StyledText>

              <StyledText style={{ color: colors.onyxBlue }} variant="b1-m">
                {plan.items[0].itemLimitType === 'NA'
                  ? plan.items[0].name
                  : plan.items[0].itemLimitType}
              </StyledText>
            </>
          }
        >
          <>
            <StyledText style={{ color: colors.black }} variant="h1">
              {plan.validityType === 'LIFETIME' ? `♾️` : plan.validityCount}
            </StyledText>

            <StyledText style={{ color: colors.onyxBlue }} variant="b1-m">
              {plan.validityType.endsWith('LY')
                ? plan.validityType.slice(0, -2)
                : plan.validityType}
            </StyledText>
          </>
        </Show>
      </View>
      <View style={{ flexDirection: 'column', gap: dimensions[1] }}>
        <View style={{ flexDirection: 'row', gap: dimensions[2] }}>
          <Show when={plan.priceBeforeDiscount !== plan.price}>
            <StyledText
              style={{ textDecorationLine: 'line-through' }}
              variant="b2"
            >
              {plan.priceBeforeDiscount}
            </StyledText>
          </Show>
          <StyledText style={{ color: colors.blueTypo }} variant="b1-m">
            {plan.price}
          </StyledText>
        </View>
        <Show when={!!plan.discountPercentage}>
          <View style={{ alignItems: 'flex-end' }}>
            <StyledText style={{ color: colors.black }} variant="c1-m">
              SAVE {plan.discountPercentage}%
            </StyledText>
          </View>
        </Show>
      </View>
    </View>
  );
};

export default PriceTile;

const PopularChip = () => {
  return (
    <View style={styles.popularChip}>
      <Image
        source={require('@images/user-profile/GoldenStar.webp')}
        style={styles.goldenStar}
      />
      <StyledText style={{ color: colors.white }} variant="b1-m">
        Popular
      </StyledText>
    </View>
  );
};
