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
  const isConsumable = type === 'CONSUMABLE';

  const { label, validityCount } = getPurchaseButtonLabel(
    plan,
    isConsumable,
    groupType
  );
  const bottomBorderStyles: ViewStyle = {
    backgroundColor: isSelected ? colors.black : colors.flashWhiteExtraLight,
    borderColor: isSelected ? colors.black : colors.transparent,
    borderWidth: isSelected ? 1.2 : 0,
  };
  const topBorderStyles: ViewStyle = {
    borderColor: isSelected ? colors.fernGreen : colors.transparent,
    borderWidth: isSelected ? 1.2 : 0,
  };
  const topBgStyles: ViewStyle = {
    backgroundColor: isSelected ? colors.tidalGreen : colors.flashWhite,
  };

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
          <StyledText style={styles.originalPrice} variant="b2">
            {plan.priceBeforeDiscount !== plan.price
              ? '₹' + plan.priceBeforeDiscount
              : ''}
          </StyledText>
        </View>
      </View>
      <View style={[styles.discountWrapper, bottomBorderStyles]}>
        <StyledText
          style={{ color: isSelected ? colors.white : colors.black }}
          variant="c1-m"
        >
          {discountToRender}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default PriceCard;
