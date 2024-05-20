import { StyledText } from '@components';
import { colors } from '@foundation';
import { View, Pressable, ViewStyle } from 'react-native';
import styles from './styles';
import { getPurchaseButtonLabel } from '../../utils';
import { useCallback, useMemo } from 'react';
import { Props } from './types';

const PriceCard = ({
  isSelected,
  plan,
  setButtonLabel,
  type,
  groupType,
}: Props) => {
  const isConsumable = useMemo(() => {
    return type === 'CONSUMABLE';
  }, [type]);

  const { label, validityCount } = getPurchaseButtonLabel(
    plan,
    isConsumable,
    groupType
  );
  const bottomBorderStyles: ViewStyle = useMemo(() => {
    return {
      backgroundColor: isSelected
        ? colors._newColors.common.black
        : colors._newColors.monoVariants.chillGrey_3,
      borderColor: isSelected
        ? colors._newColors.common.black
        : colors._newColors.common.transparent,
      borderWidth: isSelected ? 1.2 : 0,
    };
  }, [isSelected]);
  const topBorderStyles: ViewStyle = useMemo(() => {
    return {
      borderColor: isSelected
        ? colors._newColors.greenShades.greenDull1
        : colors._newColors.monoVariants.chillGrey_3,
      borderTopWidth: 1.2,
      borderRightWidth: 1.2,
      borderLeftWidth: 1.2,
    };
  }, [isSelected]);
  const topBgStyles: ViewStyle = useMemo(() => {
    return {
      backgroundColor: isSelected
        ? colors._newColors.background.tidalGreen
        : colors._newColors.monoVariants.chillGrey_1,
    };
  }, [isSelected]);

  const onCardPress = useCallback(() => {
    setButtonLabel(plan, label);
  }, [label, plan, setButtonLabel]);

  const validityCountToRender = useMemo(() => {
    return validityCount === 'inf' ? '\u221E' : validityCount;
  }, [validityCount]);

  const discountToRender = useMemo(() => {
    return plan.discountPercentage ? `SAVE ${plan.discountPercentage}%` : '...';
  }, [plan.discountPercentage]);

  const priceToRender = useMemo(() => {
    if (!plan.pricePerUnit) return `₹ ${plan.price}`;
    return plan.pricePerUnit >= 0 ? plan.pricePerUnit : plan.price;
  }, [plan.price, plan.pricePerUnit]);
  const suffixToRender = useMemo(() => {
    return plan.pricePerUnitSuffix ? '/' + plan.pricePerUnitSuffix : '';
  }, [plan.pricePerUnitSuffix]);
  const discountedPriceToRender = useMemo(() => {
    const arePricesDifferent = plan.priceBeforeDiscount !== plan.price;
    if (validityCount === 'inf' && arePricesDifferent) {
      return plan.priceBeforeDiscount;
    }
    return arePricesDifferent ? '₹' + plan.pricePerUnitBeforeDiscount : '';
  }, [
    plan.price,
    plan.priceBeforeDiscount,
    plan.pricePerUnitBeforeDiscount,
    validityCount,
  ]);
  const discountedSuffixToRender = useMemo(() => {
    if (validityCount === 'inf') {
      return '';
    }
    return plan.priceBeforeDiscount !== plan.price ? suffixToRender : '';
  }, [plan.price, plan.priceBeforeDiscount, suffixToRender, validityCount]);

  return (
    <Pressable style={[styles.wrapper, topBgStyles]} onPress={onCardPress}>
      <View style={[styles.topWrapper, topBorderStyles]}>
        <View style={styles.textWrapper}>
          <StyledText variant="h2">{validityCountToRender}</StyledText>
          <StyledText style={styles.labelText} variant="b2-m">
            {plan.label}
          </StyledText>
        </View>
        <View style={styles.textWrapper}>
          <View style={{ flexDirection: 'row' }}>
            <StyledText style={styles.priceText} variant="h2">
              {'₹' + priceToRender}
            </StyledText>
            <StyledText
              style={[styles.priceText, { alignSelf: 'flex-end' }]}
              variant="b1-m"
            >
              {suffixToRender}
            </StyledText>
          </View>
          <View style={{ flexDirection: 'row' }}>
            <StyledText style={styles.originalPrice} variant="b2-m">
              {discountedPriceToRender}
            </StyledText>
            <StyledText
              style={[styles.originalPrice, { alignSelf: 'flex-end' }]}
              variant="b2-m"
            >
              {discountedSuffixToRender}
            </StyledText>
          </View>
        </View>
      </View>
      <View style={[styles.discountWrapper, bottomBorderStyles]}>
        <StyledText
          variant="c1-m"
          style={{
            color: isSelected
              ? colors._newColors.common.white
              : colors._newColors.common.black,
          }}
        >
          {discountToRender}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default PriceCard;
