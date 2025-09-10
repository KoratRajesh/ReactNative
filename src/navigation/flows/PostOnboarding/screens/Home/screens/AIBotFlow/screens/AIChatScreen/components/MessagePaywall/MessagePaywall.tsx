import { Animated, Dimensions, Pressable, View } from 'react-native';
import {
  ArrowIcon,
  BaseButton,
  IconButton,
  Show,
  StyledText,
} from '@components';
import { Baseplan, SKU, VisibleOn } from '@types';
import RNAnimated, {
  FadeInDown,
  FadeInUp,
  FadeOutDown,
  FadeOutUp,
} from 'react-native-reanimated';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';

import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers';
import FastImage from '@d11/react-native-fast-image';
import { StyleSheet } from 'react-native';
import { borderRadii } from '@foundation/borders';
import colors from '@foundation/colors';
import { convertBase100ToHex } from '@utils';
import { getProducts } from 'react-native-iap';
import { useFetchProducts } from '@hooks';
import { usePurchaseHandler } from '@navigation/flows/PostOnboarding/screens/Monetization/hooks';

const personaVisibleOnMap = {
  rant: 'RANT_AI_PAYWALL',
  roast: 'ROAST_AI_PAYWALL',
  cupid: 'CUPID_AI_PAYWALL',
  sexualWellness: 'SEXUAL_WELLNESS_AI_PAYWALL',
};

export interface MessagePaywallRef {
  collapse: () => void;
  expand: () => void;
  isExpanded: boolean;
}

interface Props {
  currentPersona: string;
  onPurchaseFailure: (
    error: string,
    pending: boolean,
    errorCode: string
  ) => void;
  onPurchaseStart: () => void;
  onPurchaseSuccess: (type: string) => void;
  paywallSkuIds: string[];
  botImage: string;
}

const MessagePaywall = forwardRef<MessagePaywallRef, Props>(
  (
    {
      currentPersona,
      onPurchaseFailure,
      onPurchaseStart,
      onPurchaseSuccess,
      paywallSkuIds,
      botImage,
    },
    ref
  ) => {
    const { data: productsData } = useFetchProducts({}); //TODO: not use anymore just confirm once
    const [currentPlan, setCurrentPlan] = useState<Baseplan>();

    const [expanded, setExpanded] = useState(true);
    const isEnabledRef = useRef(false);
    const animateTransition = useCallback((toExpanded: boolean) => {
      setExpanded(toExpanded);
    }, []);

    const botDescription = useMemo(() => {
      switch (currentPersona) {
        case 'rant':
          return 'Your ranting session on pause. Recharge and pour your heart out';
        case 'roast':
          return 'Out of jokes! Recharge RoastAI to get roasted again';
        case 'sexualWellness':
          return 'Get honest answers to your most awkward questions, with recharge';
      }
    }, [currentPersona]);

    const collapsedBotDescription = useMemo(() => {
      switch (currentPersona) {
        case 'rant':
          return 'Need more vent time? Power up Rant AI';
        case 'roast':
          return "RoastAI's out of fire. Charge it up!";
        case 'sexualWellness':
          return 'Need more real talk? Recharge';
      }
    }, [currentPersona]);

    useImperativeHandle(
      ref,
      () => ({
        collapse: () => {
          isEnabledRef.current = true;
          animateTransition(false);
        },
        expand: () => {
          animateTransition(true);
        },
        isExpanded: expanded,
      }),
      [expanded, animateTransition]
    );
    const AnimatedPressable = RNAnimated.createAnimatedComponent(Pressable);
    const { initiatePurchase } = usePurchaseHandler(
      {
        baseplanId: currentPlan?.id ?? '',
        skuId: currentPlan?.skuId ?? '',
        skuType: 'CONSUMABLE',
      },
      'ai',
      () => onPurchaseSuccess('AI_MESSAGE'),
      onPurchaseFailure,
      'AI chatbot paywall'
    );
    const chatroomProducts: SKU[] = useMemo(() => {
      if (!productsData || !currentPersona) return [];
      const selectedPersona: VisibleOn = personaVisibleOnMap[currentPersona];
      if (!selectedPersona) return [];
      const skus = Object.values(productsData.data)
        .flat()
        .filter(
          (item) =>
            item.visibleOn.includes(selectedPersona) &&
            item.groupType === 'AI_MESSAGE' &&
            paywallSkuIds.includes(item.skuId)
        );

      return skus;
    }, [currentPersona, productsData, paywallSkuIds]);
    useEffect(() => {
      if (productsData && chatroomProducts) {
        getProducts({ skus: chatroomProducts.map((item) => item.skuId) });
      }
    }, [chatroomProducts, productsData]);

    const baseplans = useMemo(() => {
      if (!chatroomProducts) return [];
      const allPlans = chatroomProducts
        .map((product) => product.baseplans)
        .flat()
        .sort((a, b) => a.price - b.price);
      return allPlans;
    }, [chatroomProducts]);

    const startPurchase = useCallback(
      async (plan: Baseplan) => {
        setCurrentPlan(() => {
          return plan;
        });
        AnalyticsManager.logEvent({
          eventType: EventEnum.AIChatScreen,
          eventName: 'Paywall Purchase Started',
          properties: {
            type_of_chat: currentPersona,
            sku_id: plan.skuId,
          },
        });
        onPurchaseStart();

        setTimeout(() => {
          initiatePurchase(plan.skuId);
        }, 200);
      },
      [initiatePurchase, onPurchaseStart, currentPersona]
    );
    return (
      <View
        style={{
          width: '100%',
          backgroundColor: colors.background.arcticBlue,
        }}
      >
        {expanded ? (
          <AnimatedPressable
            entering={isEnabledRef.current ? FadeInUp.duration(400) : undefined}
            style={styles.wrapper}
            exiting={
              isEnabledRef.current ? FadeOutDown.duration(400) : undefined
            }
            onPress={() => {
              animateTransition(true);
            }}
          >
            <Animated.View
              style={{
                alignItems: 'center',
              }}
            >
              <View
                style={{
                  width: 60,
                  height: 60,
                  backgroundColor: colors.primary.blueShadesBlue_10,
                  borderRadius: borderRadii.full,
                  justifyContent: 'center',
                  alignContent: 'center',
                  alignItems: 'center',
                }}
              >
                <FastImage
                  source={{
                    uri: botImage,
                  }}
                  style={{
                    height: 60,
                    width: 60,
                  }}
                />
              </View>
              <StyledText
                style={{
                  textAlign: 'center',
                  marginTop: 12,
                }}
              >
                {botDescription}
              </StyledText>
            </Animated.View>

            {paywallSkuIds.length == 1 && expanded ? (
              <Animated.View>
                <BaseButton
                  label={`Get for ₹${baseplans[0].price}`}
                  size="xs"
                  onPress={() => {
                    startPurchase(baseplans[0]);
                  }}
                />
              </Animated.View>
            ) : null}
            <Show when={paywallSkuIds.length > 1 && expanded}>
              <Animated.View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                {baseplans.map((plan) => (
                  <PlanOption
                    key={plan.id}
                    price={'₹' + plan.price}
                    messageCount={
                      `${plan.validityCount}`
                      // plan.items[0].itemLimitType === 'UNLIMITED'
                      //   ? 'Unlimited'
                      //   : plan.items[0].itemLimit
                    }
                    onPress={() => startPurchase(plan)}
                  />
                ))}
              </Animated.View>
            </Show>
          </AnimatedPressable>
        ) : null}
        {!expanded ? (
          <AnimatedPressable
            exiting={isEnabledRef.current ? FadeOutUp.duration(400) : undefined}
            style={styles.wrapper}
            entering={
              isEnabledRef.current ? FadeInDown.duration(400) : undefined
            }
            onPress={() => {
              animateTransition(true);
            }}
          >
            {
              <Animated.View
                style={{
                  alignItems: 'center',
                  flexDirection: 'row',
                  width: '100%',
                  gap: 8,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: colors.primary.blueShadesBlue_10,
                    borderRadius: borderRadii.full,
                    justifyContent: 'center',
                    alignContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <FastImage
                    source={{
                      uri: botImage,
                    }}
                    style={{
                      height: 40,
                      width: 40,
                    }}
                  />
                </View>
                <StyledText
                  style={{
                    flex: 1,
                  }}
                >
                  {collapsedBotDescription}
                </StyledText>
                <IconButton
                  icon={
                    <View
                      style={{
                        transform: [{ rotate: '-90deg' }],
                      }}
                    >
                      <ArrowIcon size={12} />
                    </View>
                  }
                  onPress={() => {
                    animateTransition(true);
                    //   animateTransition(true);
                  }}
                />
              </Animated.View>
            }
            {paywallSkuIds.length == 1 && expanded ? (
              <Animated.View>
                <BaseButton
                  label={`Get for ₹${baseplans[0].price}`}
                  size="xs"
                  onPress={() => {
                    startPurchase(baseplans[0]);
                  }}
                />
              </Animated.View>
            ) : null}
            <Show when={paywallSkuIds.length > 1 && expanded}>
              <Animated.View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                {baseplans.map((plan) => (
                  <PlanOption
                    key={plan.id}
                    price={'₹' + plan.price}
                    messageCount={
                      `${plan.validityCount}`
                      // plan.items[0].itemLimitType === 'UNLIMITED'
                      //   ? 'Unlimited'
                      //   : plan.items[0].itemLimit
                    }
                    onPress={() => startPurchase(plan)}
                  />
                ))}
              </Animated.View>
            </Show>
          </AnimatedPressable>
        ) : null}
      </View>
    );
  }
);
interface PlanOptionProps {
  messageCount: string | number;
  price: string;
  onPress?: () => void;
}

const PlanOption = ({ messageCount, price, onPress }: PlanOptionProps) => {
  return (
    <Pressable style={styles.container} onPress={onPress}>
      <StyledText style={styles.messageCount} variant="b2-m">
        {messageCount}
      </StyledText>
      <StyledText style={styles.label} variant="b2-m">
        Messages
      </StyledText>
      <BaseButton label={price} size="sm" onPress={onPress} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.monoVariants.chillGrey_2,
    borderRadius: 20,
    borderWidth: 1.2,
    flex: 1,
    gap: 2,
    justifyContent: 'center',
    paddingVertical: 12,
  },
  label: {
    color: colors.typography.onyx,
    marginBottom: 16,
  },
  messageCount: {
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 16,
    elevation: 20,
    gap: 12,
    left: 20,
    marginVertical: 16,
    padding: 16,
    shadowColor: colors.common.black + convertBase100ToHex(20),
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 3.84,
    width: Dimensions.get('screen').width - 40,
  },
});

export default MessagePaywall;
