import { StyledText } from '@components';
import { colors } from '@foundation';
import { View, Pressable } from 'react-native';
// import FastImage from 'react-native-fast-image';
import styles from './styles';
import { Props } from '../PriceTile/types';
import { getPurchaseButtonLabel } from '../../utils';
import { useCallback, useMemo } from 'react';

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

const PriceCard = ({ isSelected, plan, setButtonLabel, type }: Props) => {
  const isConsumable = type === 'CONSUMABLE';

  const { label, validityCount } = getPurchaseButtonLabel(plan, isConsumable);

  const borderStyles = {
    backgroundColor: isSelected ? colors.tidalGreen : colors.flashWhite,
    borderColor: isSelected ? colors.darkGreen : colors.transparent,
    borderWidth: isSelected ? 1.2 : 0,
  };
  const onCardPress = useCallback(() => {
    setButtonLabel(plan, label);
  }, [label, plan, setButtonLabel]);
  const validityCountToRender = useMemo(() => {
    if (validityCount == 'inf') {
      return '\u221E';
    } else return validityCount;
  }, [validityCount]);

  return (
    <Pressable style={[styles.wrapper, borderStyles]} onPress={onCardPress}>
      <View style={{ alignItems: 'center', gap: 16 }}>
        <View style={{ alignItems: 'center' }}>
          <StyledText variant="h2">{validityCountToRender}</StyledText>
          <StyledText
            style={{ textAlign: 'center', color: colors.onyxBlue }}
            variant="b2-m"
          >
            {plan.label}
          </StyledText>
        </View>
        <View style={{ alignItems: 'center' }}>
          <StyledText style={{ color: colors.blueTypo }} variant="h2">
            {'₹' + plan.price}
          </StyledText>
          <StyledText
            style={{ textDecorationLine: 'line-through' }}
            variant="b2"
          >
            {plan.priceBeforeDiscount !== plan.price
              ? '₹' + plan.priceBeforeDiscount
              : ''}
          </StyledText>
        </View>
      </View>
    </Pressable>
  );
};

export default PriceCard;

// const PopularChip = () => {
//   return (
//     <View style={styles.popularChip}>
//       <FastImage
//         source={require('@images/user-profile/GoldenStar.webp')}
//         style={styles.goldenStar}
//       />
//       <StyledText style={{ color: colors.white }} variant="c1-m">
//         Popular
//       </StyledText>
//     </View>
//   );
// };
