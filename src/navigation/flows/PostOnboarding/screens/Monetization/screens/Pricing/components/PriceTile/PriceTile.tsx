import { Pressable, View } from 'react-native';

import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import FastImage from 'react-native-fast-image';
import type { Props } from './types';
import { getPurchaseButtonLabel } from '../../utils';

const BG_COLOR = '#F1F1F1';

/**
 "plan": {
    "discountPercentage": 60,
    "pricePerUnit": 14.14,
    "pricePerUnitBeforeDiscount": 35.57,
    "id": "bp-con-9",
    "isPopular": true,
    "price": 99,
    "priceBeforeDiscount": 249,
    "validityCount": 7,
    "validityType": "DAILY",
    "items": [
      {
        "name": "TWO_X_MEMES",
        "itemLimit": 7,
        "itemLimitType": "DAILY"
      }
    ],
    "skuId": "ps_2x_memes_5",
    "label": "Days",
    "isDisabled": false
  },

 */

const PriceTile = ({ plan, type, setButtonLabel, isSelected }: Props) => {
  const isConsumable = type === 'CONSUMABLE';

  const { label, validityCount } = getPurchaseButtonLabel(plan, isConsumable);

  const selectedStyles = {
    backgroundColor: isSelected ? colors.tidalGreen : BG_COLOR,
    borderColor: isSelected ? colors.darkGreen : colors.transparent,
    borderWidth: isSelected ? 1.2 : 0,
  };

  return (
    <Pressable
      style={[styles.priceTile, selectedStyles]}
      onPress={() => {
        setButtonLabel(plan, label);
      }}
    >
      <Show when={plan.isPopular ? plan.price != 0 : false}>
        <View style={styles.popularWrapper}>
          <PopularChip />
        </View>
      </Show>
      <View
        style={{
          flexDirection: 'row',
          gap: 12,
          alignSelf: 'center',
          alignItems: 'center',
        }}
      >
        <Show
          when={validityCount !== 'inf'}
          fallback={
            <StyledText style={{ fontSize: 26 }} variant="h1">
              {`\u221E`}
            </StyledText>
          }
        >
          <StyledText style={{ color: colors.black }} variant="h1">
            {validityCount}
          </StyledText>
        </Show>

        <StyledText style={{ color: colors.onyxBlue }} variant="b1-m">
          {plan.label}
        </StyledText>
      </View>
      <View
        style={{
          flexDirection: 'column',
          gap: dimensions[1],
          alignSelf: 'center',
        }}
      >
        <View style={{ flexDirection: 'row', gap: dimensions[2] }}>
          <Show when={plan.priceBeforeDiscount !== plan.price}>
            <StyledText
              style={{ textDecorationLine: 'line-through' }}
              variant="b2"
            >
              {'₹' + plan.priceBeforeDiscount}
            </StyledText>
          </Show>
          <StyledText style={{ color: colors.blueTypo }} variant="h4">
            {plan.price === 0 ? 'FREE' : '₹' + plan.price}
          </StyledText>
        </View>
        <Show when={!!plan.discountPercentage}>
          <View style={{ alignItems: 'flex-end' }}>
            <StyledText style={{ color: colors.vampireBlack }} variant="c1-m">
              SAVE {plan.discountPercentage}%
            </StyledText>
          </View>
        </Show>
      </View>
    </Pressable>
  );
};

export default PriceTile;

const PopularChip = () => {
  return (
    <View style={styles.popularChip}>
      <FastImage
        source={require('@images/user-profile/GoldenStar.webp')}
        style={styles.goldenStar}
      />
      <StyledText style={{ color: colors.white }} variant="c1-m">
        Popular
      </StyledText>
    </View>
  );
};
