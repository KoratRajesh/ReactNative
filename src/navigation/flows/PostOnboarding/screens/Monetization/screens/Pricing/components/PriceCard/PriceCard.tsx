import { Show, StyledText } from '@components';
import { useCallback, useMemo } from 'react';
import { Pressable, View, ViewStyle } from 'react-native';

import { colors } from '@foundation';
import { generatePlanLabelInfoForFlow } from '../../../../utils';
import styles from './styles';
import { Props } from './types';

const PriceCard = ({
  flow,
  isSelected,
  plan,
  setButtonLabel,
  type,
  groupType,
  offerTextComponent,
  discountPercentage,
  isOfferActive,
  discountText,
}: Props) => {
  const isConsumable = useMemo(() => {
    return type === 'CONSUMABLE';
  }, [type]);

  const isPremiumDiscount = flow === 'premium-discount';
  const isPricingFlow = flow === 'pricing';

  const { label, validityCount } = generatePlanLabelInfoForFlow(
    plan,
    isConsumable,
    groupType
  );
  const emptyDiscount: ViewStyle = useMemo(() => {
    return {
      backgroundColor: colors.common.transparent,
    };
  }, []);

  const bottomBorderStyles: ViewStyle = useMemo(() => {
    return {
      backgroundColor: isSelected
        ? colors.common.black
        : isOfferActive && flow === 'offer-new'
        ? colors.primary.blueShadesBlue_11
        : colors.monoVariants.chillGrey_3,
    };
  }, [isSelected, isOfferActive, flow]);

  const topBgStyles: ViewStyle = useMemo(() => {
    return {
      backgroundColor: isSelected
        ? colors.background.tidalGreen
        : (isOfferActive && flow === 'offer-new') ||
          groupType == 'AI_CALL_SECOND'
        ? colors.common.white
        : colors.monoVariants.chillGrey_1,
      borderColor: isSelected
        ? colors.greenShades.greenDull1
        : colors.monoVariants.chillGrey_3,
    };
  }, [isSelected, isOfferActive, flow, groupType]);

  const onCardPress = useCallback(() => {
    setButtonLabel(plan, label);
  }, [label, plan, setButtonLabel]);

  const validityCountToRender = useMemo(() => {
    return validityCount === 'inf' ? '\u221E' : validityCount;
  }, [validityCount]);

  const discountToRender = useMemo(() => {
    if (discountText) return discountText;
    if (isOfferActive && flow != 'offer') {
      return `${plan.discountPercentage}% OFF`;
    }
    return plan.discountPercentage
      ? `${flow !== 'offer' ? 'SAVE ' : ''}${plan.discountPercentage}%${
          flow === 'offer' ? ' OFF' : ''
        }`
      : '';
  }, [discountText, isOfferActive, flow, plan.discountPercentage]);

  const priceToRender = useMemo(() => {
    if (!plan.pricePerUnit) return `${plan.price}`;
    return plan.pricePerUnit >= 0 ? plan.pricePerUnit : plan.price;
  }, [plan.price, plan.pricePerUnit]);

  const suffixToRender = useMemo(() => {
    return plan.pricePerUnitSuffix ? plan.pricePerUnitSuffix : '';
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

  //TODO: update this logic
  const getofferItems = useCallback(() => {
    return {
      priceBeforeDiscount: plan?.pricePerUnitBeforeDiscount,
      price: plan?.pricePerUnit,
    };
  }, [plan?.pricePerUnitBeforeDiscount, plan?.pricePerUnit]);
  // const getofferItems = useCallback(() => {
  //   if (isOfferActive && plan?.offers?.length > 0) {
  //     return {
  //       priceBeforeDiscount: plan?.offers[0]?.pricePerUnitBeforeDiscount,
  //       price: plan?.offers[0]?.pricePerUnit,
  //     };
  //   }

  //   return null;
  // }, [isOfferActive, plan?.offers]);

  const hasDiscountedPrice = (value: string | number): boolean =>
    (typeof value === 'number' && value > 0) ||
    (typeof value === 'string' && value.trim() !== '');

  const discountedSuffixToRender = useMemo(() => {
    if (validityCount === 'inf') {
      return '';
    }
    return plan.priceBeforeDiscount !== plan.price ? suffixToRender : '';
  }, [plan.price, plan.priceBeforeDiscount, suffixToRender, validityCount]);

  const matchChances = useMemo(() => {
    return plan.lastPurchasedText ?? undefined;
  }, [plan.lastPurchasedText]);

  const discountedInfo = useMemo(
    () =>
      discountPercentage && isOfferActive
        ? `${discountPercentage}% OFF`
        : discountToRender,
    [discountPercentage, discountToRender, isOfferActive]
  );

  return (
    <Pressable
      style={[styles.wrapper, topBgStyles, isOfferActive ? { flex: 1 } : {}]}
      onPress={onCardPress}
    >
      <View
        style={[
          styles.topWrapper,
          isOfferActive
            ? {
                flex: 1,
              }
            : {},
          isOfferActive && flow === 'offer-new'
            ? {
                borderColor: colors.divider.dividerBlueDiv,
                borderWidth: 1,
              }
            : {},
        ]}
      >
        <View style={styles.textWrapper}>
          <StyledText variant="h2">{validityCountToRender}</StyledText>
          <StyledText style={styles.labelText} variant="b2-m">
            {plan.label}
          </StyledText>
        </View>
        <View style={styles.textWrapper}>
          <View style={{ alignItems: 'center' }}>
            <StyledText style={styles.priceTextMain} variant="h2">
              {'₹' +
                (isOfferActive
                  ? getofferItems()?.price || priceToRender
                  : priceToRender)}
            </StyledText>
            <Show when={!hasDiscountedPrice(discountedPriceToRender)}>
              <StyledText
                style={[styles.priceText, { alignSelf: 'center' }]}
                variant="b2"
              >
                {suffixToRender}
              </StyledText>
            </Show>
          </View>
          <Show
            when={hasDiscountedPrice(
              isOfferActive
                ? getofferItems()?.price || discountedPriceToRender
                : discountedPriceToRender
            )}
          >
            <View style={{ flexDirection: 'row' }}>
              <StyledText style={{ textAlign: 'center' }}>
                <Show
                  when={
                    ((!!isOfferActive && getofferItems()?.price) ||
                      priceToRender) !==
                    (getofferItems()?.priceBeforeDiscount ||
                      discountedPriceToRender)
                  }
                >
                  <Show
                    when={
                      !String(
                        getofferItems()?.priceBeforeDiscount ||
                          discountedPriceToRender
                      ).includes('₹')
                    }
                  >
                    {!plan.pricePerUnitSuffix && (
                      <StyledText style={styles.originalPriceText} variant="b2">
                        ₹
                      </StyledText>
                    )}
                  </Show>
                </Show>
                <Show
                  when={
                    ((!!isOfferActive && getofferItems()?.price) ||
                      priceToRender) !==
                    (getofferItems()?.priceBeforeDiscount ||
                      discountedPriceToRender)
                  }
                >
                  <StyledText style={styles.originalPrice} variant="b2">
                    {isOfferActive
                      ? getofferItems()?.priceBeforeDiscount ||
                        discountedPriceToRender
                      : discountedPriceToRender}{' '}
                    {isOfferActive && !!discountedSuffixToRender ? (
                      <StyledText style={styles.originalPriceText} variant="b2">
                        {` `}
                      </StyledText>
                    ) : null}
                    {isOfferActive ? (
                      <StyledText
                        variant="b2"
                        style={[
                          styles.originalPriceText,
                          { alignSelf: 'flex-end', textDecorationLine: 'none' },
                        ]}
                      >
                        {`${discountedSuffixToRender}`}
                      </StyledText>
                    ) : null}
                  </StyledText>
                </Show>
              </StyledText>
              {!isOfferActive && (
                <StyledText
                  style={[styles.originalPriceText, { alignSelf: 'flex-end' }]}
                  variant="b2"
                >
                  {`${discountedSuffixToRender}`}
                </StyledText>
              )}
            </View>
          </Show>
        </View>
      </View>
      <Show when={!isPremiumDiscount}>
        <View
          style={[
            styles.discountWrapper,
            bottomBorderStyles,
            isPricingFlow
              ? matchChances === undefined && emptyDiscount
              : discountedInfo === '' && emptyDiscount,
          ]}
        >
          <StyledText
            variant="c1-m"
            style={{
              color: isSelected
                ? colors.background.tidalGreen
                : colors.typography.onyx,
            }}
          >
            {isPricingFlow ? matchChances : discountedInfo}
          </StyledText>
          {offerTextComponent}
        </View>
      </Show>
    </Pressable>
  );
};

export default PriceCard;
