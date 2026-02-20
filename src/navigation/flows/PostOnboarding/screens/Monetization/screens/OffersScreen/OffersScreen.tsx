import { AnalyticsManager, EventEnum } from '@managers';
import {
  AppState,
  AppStateStatus,
  Linking,
  Modal,
  Platform,
  Pressable,
  View,
} from 'react-native';
import {
  CrossIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import {
  FlowScreenProductsResponse,
  ProductDetails,
  PurchaseDropOffPayload,
} from '@api/v1/products/types';
import {
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
} from '../Pricing/components';
import { PriceCardInfoProps, Props } from './types';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  useFetchSingleFlowProducts,
  useInterventionQueue,
  usePurchaseDropOffMutation,
  useVerifyPendingPurchasesMutation,
} from '@hooks';
import { useOfferUtils, usePurchaseHandler } from '../../hooks';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import OfferCountdown from './OfferCountdown';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { PurchasableGroupTypes } from '@types';
import React from 'react';
import { debounce } from '@utils';
import {
  fetchProducts,
  finishTransaction,
  getPendingTransactionsIOS,
} from 'react-native-iap';
import { getUniqueSkusForFlow } from '../../utils';
import styles from './styles';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const metaDataMap = {
  SUPERVIBE: {
    singular: 'Supervibe',
    plural: 'Supervibes',
    source: require('@assets/images/monetization/supervibes_black.webp'),
  },
  COMPLIMENT: {
    singular: 'Compliment',
    plural: 'Compliments',
    source: require('@assets/images/monetization/compliments_black.webp'),
  },
  TWO_X_MEMES: {
    singular: 'profile',
    plural: 'profiles',
    source: require('@assets/images/monetization/profiles_black.webp'),
  },
} as const;

const getMetaData = (
  name: PurchasableGroupTypes,
  limit: number,
  limitType: string
) => {
  const meta = metaDataMap[name];
  if (!meta) return null;
  const label = limit === 1 ? meta.singular : meta.plural;
  const timeLabel = limitType === 'WEEKLY' ? '/ week' : 'everyday';
  return {
    title:
      name === 'TWO_X_MEMES'
        ? '2x profiles\neveryday'
        : `${limit} ${label}\n${timeLabel}`,
    source: meta.source,
  };
};
const OffersScreen = ({ navigation, route }: Props) => {
  const flowName = route.params.flowName;
  const isTimerOnTop = route.params.isTimerOnTop;
  const showClaimText = isTimerOnTop || flowName === ProductFlow.RenewalOffer;
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  const [selectedBasePlan, setSelectedBasePlan] = useState<ProductDetails>();

  const { data: products } = useFetchSingleFlowProducts({
    flowName: flowName,
  });
  const { offerSignatures } = useOfferUtils({
    flowName: flowName,
  });

  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return products?.data.isIosSubscriptionOffersEnabled ?? false;
  }, [products?.data.isIosSubscriptionOffersEnabled]);

  const purchaseProducts: FlowScreenProductsResponse | null = useMemo(() => {
    const flowDetails = products?.data?.flowDetails?.[flowName] ?? [];
    return flowDetails[0] ?? null;
  }, [flowName, products]);

  const abExperiment = useMemo(() => {
    return purchaseProducts?.abExperiment;
  }, [purchaseProducts?.abExperiment]);

  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [successWithInfoModalVisible, setSuccessWithInfoModalVisible] =
    useState(false);
  const openWithInfoSuccessModal = useCallback(
    () => setSuccessWithInfoModalVisible(true),
    []
  );
  const closeWithInfoSuccessModal = useCallback(
    () => setSuccessWithInfoModalVisible(false),
    []
  );
  const [loading, setLoading] = useState(false);
  const purchaseTrackerRef = useRef(false);

  const startLoading = useCallback(() => setLoading(true), []);
  const stopLoading = useCallback(() => setLoading(false), []);
  const { processNextIntervention } = useInterventionQueue();
  // useEffect(() => {
  //   //TODO: check in live iOS App for check outside payment done
  //   const unsubscribe = purchaseUpdatedListener((purchase) => {
  //     console.log('purchase', purchase);
  //   });
  //   const errorUnsubscribe = purchaseErrorListener((error) => {
  //     console.log('error', error);
  //   });
  //   return () => {
  //     unsubscribe.remove();
  //     errorUnsubscribe.remove();
  //   };
  // }, []);
  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', () => {
      processNextIntervention();
    });
    return listener;
  }, [navigation, processNextIntervention]);

  const onSuccess = useCallback(() => {
    stopLoading();

    purchaseTrackerRef.current = true;
    AnalyticsManager.logEvent({
      eventType: EventEnum.PaymentSuccessPopup,
      eventName: 'Appeared',
      properties: {
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        product_ab_exp_variant:
          selectedBasePlan?.abExperiment?.abExpVariant ?? '',
        product_ab_exp_name: selectedBasePlan?.abExperiment?.abExpName ?? '',
        product_ab_platform: selectedBasePlan?.abExperiment?.abPlatform ?? '',
        type: isTimerOnTop ? 'REMINDER' : 'NORMAL',
        source: flowName,
        option: selectedBasePlan?.validityType,
        validityCount: selectedBasePlan?.validityCount ?? '',
        validityType: selectedBasePlan?.validityType,
        groupType: selectedBasePlan?.groupType,
        price: selectedBasePlan?.price ?? 0,
      },
    });
    openWithInfoSuccessModal();
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    flowName,
    isTimerOnTop,
    openWithInfoSuccessModal,
    selectedBasePlan?.abExperiment?.abExpName,
    selectedBasePlan?.abExperiment?.abExpVariant,
    selectedBasePlan?.abExperiment?.abPlatform,
    selectedBasePlan?.groupType,
    selectedBasePlan?.validityCount,
    selectedBasePlan?.validityType,
    selectedBasePlan?.price,
    stopLoading,
  ]);

  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);

  const isRedeemCodeOpened = useRef(false);
  const { mutateAsync } = useVerifyPendingPurchasesMutation({});
  const handlePendingPurchases = useCallback(async () => {
    if (Platform.OS === 'ios') {
      getPendingTransactionsIOS().then(async (purchases) => {
        if (purchases.length === 0) {
          return;
        }
        const transactionsList: {
          product_id: string;
          transaction_date: number;
          transaction_id: string | undefined;
        }[] = [];
        purchases.forEach(async (purchase) => {
          const transactionDetails = {
            product_id: purchase.productId,
            transaction_date: purchase.transactionDate,
            transaction_id: purchase.transactionId,
          };
          transactionsList.push(transactionDetails);
        });
        try {
          await mutateAsync({
            payload: {
              transaction_details: transactionsList,
            },
          });
        } catch (error) {
          console.error('appStoreMutation Error:', error);
        }
        purchases.forEach(async (purchase) => {
          try {
            await finishTransaction({
              purchase,
            });
          } catch (error) {
            console.log('finishTransaction Error:', error);
          }
        });
      });
    }
  }, [mutateAsync]);

  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/active|inactive/) &&
        nextAppState === 'background'
      ) {
        backgroundStartTime.current = Date.now();
      }
      if (
        appState.current === 'background' &&
        nextAppState.match(/active|inactive/)
      ) {
        if (backgroundStartTime.current) {
          const timeSpent = Date.now() - backgroundStartTime.current;
          setTotalBackgroundTime((prev) => prev + timeSpent);
          backgroundStartTime.current = null;
        }
        if (isRedeemCodeOpened.current) {
          isRedeemCodeOpened.current = false;
          handlePendingPurchases();
        }
      }
      appState.current = nextAppState;
    };
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [handlePendingPurchases]);

  const screenStartTimeRef = useRef<number>(0);
  useFocusEffect(
    useCallback(() => {
      if (!screenStartTimeRef.current) screenStartTimeRef.current = Date.now();
    }, [])
  );

  const isPaymentInPending = useRef(false);
  const callPurchaseDropOffAPI = useCallback(
    ({ errorCode, fromClose }: { errorCode?: string; fromClose?: boolean }) => {
      const drop_off_type = fromClose
        ? 1
        : errorCode === 'E_USER_CANCELLED'
        ? 2
        : 3;
      const time_spent_ms =
        screenStartTimeRef.current > 0
          ? Math.max(
              Date.now() - screenStartTimeRef.current - totalBackgroundTime,
              0
            )
          : 0;
      const planDetails = selectedBasePlan;
      if (planDetails) {
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: flowName,
          product_details: {
            base_plan_identifier: planDetails.basePlanIdentifier,
            is_offer: planDetails.isOffer,
            offer_identifier: planDetails.offerIdentifier,
            price: planDetails.price,
            product_group_type: planDetails.groupType,
            product_sku_id: planDetails.productSkuId,
            product_type: planDetails.type,
            validity_type: planDetails.validityType,
          },
          screen_name: purchaseProducts?.screenName ?? '',
          source_name: route.params.source ?? '',
          time_spent_ms,
        };
        if (!isPaymentInPending.current) {
          markPurchaseDropoff({ payload: dropOffPayload });
        }
      }
    },
    [
      flowName,
      markPurchaseDropoff,
      purchaseProducts?.screenName,
      route.params.source,
      selectedBasePlan,
      totalBackgroundTime,
    ]
  );

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', () => {
      if (!purchaseTrackerRef.current) {
        callPurchaseDropOffAPI({ fromClose: true });
      }
    });

    return navListener;
  }, [callPurchaseDropOffAPI, navigation]);

  const debouncedDropOff = useMemo(
    () =>
      debounce(
        'call-drop-off-api',
        (errorCode: string) => callPurchaseDropOffAPI({ errorCode }),
        500
      ),
    [callPurchaseDropOffAPI]
  );

  const onError = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      if (error) {
        isPaymentInPending.current = pending;
        debouncedDropOff(errorCode);
        stopLoading();
        if (pending) {
          setPendingModalVisivle(true);
        }
      }
    },
    [debouncedDropOff, stopLoading]
  );
  const { initiateSubscription, initiatePurchase } = usePurchaseHandler(
    {
      baseplanId: selectedBasePlan?.basePlanIdentifier ?? '',
      skuId: selectedBasePlan?.productSkuId ?? '',
      skuType: selectedBasePlan?.type ?? '',
    },
    selectedBasePlan?.isOffer ? 'offer' : 'normal',
    onSuccess,
    onError,
    route.params.source
  );

  useEffect(() => {
    if (purchaseProducts) {
      const uniqueSkus = getUniqueSkusForFlow([purchaseProducts]);
      fetchProducts({ skus: uniqueSkus.consumable });
    }
  }, [purchaseProducts]);

  const offerEndTime = useMemo(() => {
    return new Date(purchaseProducts?.offerExpiresAt ?? '')?.getTime() || 0;
  }, [purchaseProducts?.offerExpiresAt]);

  const onPressSuccessModalActionButton = () => {
    closeWithInfoSuccessModal();
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }, 200);
  };

  const callBuyButtonEvent = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PremiumOfferScreen,
      eventName: 'Buy Button',
      properties: {
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        product_ab_exp_variant:
          selectedBasePlan?.abExperiment?.abExpVariant ?? '',
        option: selectedBasePlan?.validityType ?? '',
        product_ab_exp_name: selectedBasePlan?.abExperiment?.abExpName ?? '',
        product_ab_platform: selectedBasePlan?.abExperiment?.abPlatform ?? '',
        type: isTimerOnTop ? 'REMINDER' : 'NORMAL',
        source: flowName,
        price: selectedBasePlan?.price ?? 0,
      },
    });
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    flowName,
    isTimerOnTop,
    selectedBasePlan?.abExperiment?.abExpName,
    selectedBasePlan?.abExperiment?.abExpVariant,
    selectedBasePlan?.abExperiment?.abPlatform,
    selectedBasePlan?.validityType,
    selectedBasePlan?.price,
  ]);

  const onPressBuyButton = async () => {
    callBuyButtonEvent();

    const productSkuId = selectedBasePlan?.productSkuId ?? '';
    const psSubReplacementMode = selectedBasePlan?.psSubReplacementMode;

    if (selectedBasePlan?.type === 'SUBSCRIPTION') {
      const basePlanIdentifier = selectedBasePlan?.basePlanIdentifier ?? '';
      const offerIdentifier = selectedBasePlan?.offerIdentifier;
      const isOffer = selectedBasePlan?.isOffer;
      if (isOffer && isIosSubscriptionOffersEnabled && Platform.OS === 'ios') {
        const offerCode = selectedBasePlan?.offerCode;
        const offerType = selectedBasePlan?.offerType;
        if (offerType === 'CUSTOM_CODE' && offerCode) {
          isRedeemCodeOpened.current = true;
          Linking.openURL(
            `https://apps.apple.com/redeem/?ctx=offercodes&id=1551217274&code=${offerCode}`
          );
        } else if (
          offerType === 'PROMOTIONAL' &&
          offerIdentifier &&
          offerSignatures
        ) {
          const iosOfferDetails = offerSignatures[offerIdentifier];
          startLoading();
          initiateSubscription(
            productSkuId,
            basePlanIdentifier,
            offerIdentifier,
            iosOfferDetails,
            undefined
          );
        }
      } else {
        startLoading();
        initiateSubscription(
          productSkuId,
          basePlanIdentifier,
          offerIdentifier,
          undefined,
          psSubReplacementMode
        );
      }
    } else {
      startLoading();
      initiatePurchase(productSkuId, selectedBasePlan?.offerIdentifier);
    }
  };

  const onPressClose = () => {
    navigation.goBack();
  };
  const onTimeEnd = () => {
    // navigation.goBack();
  };

  // const offerExpiryPosition =
  //   purchaseProducts?.templateDetails.otherMeta.offerExpiryPosition ?? '';
  const validateCount = (count: string) => {
    return count === 'inf' ? '\u221E' : count;
  };

  const offPercentage = useMemo(
    () => `${selectedBasePlan?.discountText ?? ''}`,
    [selectedBasePlan?.discountText]
  );
  const isPremium = useMemo(
    () => selectedBasePlan?.groupType === 'SUBSCRIPTION',
    [selectedBasePlan?.groupType]
  );

  const firstTimeRef = useRef(true);
  useEffect(() => {
    if (firstTimeRef.current) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.PremiumOfferScreen,
        eventName: 'Screen Opened',
        properties: {
          screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
          screen_ab_exp_name: abExperiment?.abExpName ?? '',
          screen_ab_platform: abExperiment?.abPlatform ?? '',
          type: isTimerOnTop ? 'REMINDER' : 'NORMAL',
          source: flowName,
        },
      });
      firstTimeRef.current = false;
    }
  }, [
    abExperiment?.abExpName,
    abExperiment?.abExpVariant,
    abExperiment?.abPlatform,
    flowName,
    isTimerOnTop,
  ]);

  useEffect(() => {
    if (
      selectedBasePlan === undefined &&
      purchaseProducts?.productDetails?.length
    ) {
      setSelectedBasePlan(purchaseProducts.productDetails[0]);
    }
  }, [purchaseProducts?.productDetails, selectedBasePlan]);

  const renderedOffering = selectedBasePlan?.items?.map((item, index) => {
    const data = getMetaData(
      item.name as PurchasableGroupTypes,
      item.itemLimit,
      item.itemLimitType
    );
    if (!data) return null;
    return (
      <React.Fragment key={item.name}>
        <View style={styles.offeringInfoWrap}>
          <FastImage source={data.source} style={styles.offeringIcon} />
          <StyledText style={styles.offeringTitle} variant="c1-m">
            {data.title}
          </StyledText>
        </View>
        {index < selectedBasePlan.items.length - 1 && (
          <View style={styles.divider} />
        )}
      </React.Fragment>
    );
  });

  const renderedProducts = purchaseProducts?.productDetails?.map((plan) => {
    return (
      <PriceInfoCard
        key={plan.basePlanIdentifier}
        duration={plan.label}
        offerPrice={plan.price}
        originalPrice={plan.priceBeforeDiscount}
        title={validateCount(plan.labelCount)}
        isSelected={
          selectedBasePlan?.basePlanIdentifier === plan.basePlanIdentifier
        }
        onPressCard={() => {
          if (loading) return;
          AnalyticsManager.logEvent({
            eventType: EventEnum.PremiumOfferScreen,
            eventName: 'Option Selected',
            properties: {
              option: plan.validityType,
              screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
              screen_ab_exp_name: abExperiment?.abExpName ?? '',
              screen_ab_platform: abExperiment?.abPlatform ?? '',
              product_ab_exp_variant: plan?.abExperiment?.abExpVariant ?? '',
              product_ab_exp_name: plan?.abExperiment?.abExpName ?? '',
              product_ab_platform: plan?.abExperiment?.abPlatform ?? '',
              type: isTimerOnTop ? 'REMINDER' : 'NORMAL',
              source: flowName,
              price: plan?.price ?? 0,
            },
          });
          setSelectedBasePlan(plan);
        }}
      />
    );
  });

  const buttonLabel = useMemo(() => {
    return (purchaseProducts?.productDetails?.length ?? 0) > 1
      ? `Get ${
          selectedBasePlan?.labelCount === 'inf'
            ? ''
            : selectedBasePlan?.labelCount
        } ${selectedBasePlan?.label} plan for ₹${selectedBasePlan?.price}`
      : `Only ₹${selectedBasePlan?.price} / ${selectedBasePlan?.label}`;
  }, [
    purchaseProducts?.productDetails?.length,
    selectedBasePlan?.label,
    selectedBasePlan?.labelCount,
    selectedBasePlan?.price,
  ]);
  const isSinglesDay = flowName === 'singles_day_offer';

  return (
    <ScreenFrame screenName="OffersScreen">
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <FastImage
            resizeMode="cover"
            style={styles.image}
            source={{
              uri: purchaseProducts?.templateDetails.otherMeta?.bgUrl ?? '',
            }}
          />
          <View style={[styles.headerInside, wrapperStyle]}>
            <View style={styles.headerTitle}>
              <StyledText
                style={isSinglesDay ? styles.dayOffer : styles.welcomeOffer}
              >
                {purchaseProducts?.templateDetails.headerText ?? ''}
              </StyledText>
              <Pressable
                style={[styles.crossIcon, isSinglesDay && styles.tDisabled]}
                onPress={onPressClose}
              >
                <CrossIcon
                  size={16}
                  color={
                    isSinglesDay ? colors.common.black : colors.common.white
                  }
                />
              </Pressable>
            </View>
          </View>
          {isSinglesDay ? (
            <View style={styles.bgOverlay}>
              <LinearGradient
                colors={['#05050500', '#0505053D', '#050505BD', '#050505']}
                end={{ x: 0.5, y: 1 }}
                locations={[0.65, 0.73, 0.84, 1]}
                start={{ x: 0.5, y: 0 }}
                style={styles.bgOverlay}
              />
              <View style={styles.singleDayWrap}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/user-profile/PIP_crown.webp')}
                  style={styles.pipCrown}
                />
                <StyledText style={styles.offText} variant="h-ultra-max">
                  {showClaimText ? 'Claim your' : offPercentage}
                </StyledText>
                <Show when={isPremium}>
                  <StyledText style={styles.premiumText} variant="h-ultra-max">
                    {showClaimText ? offPercentage : `Premium`}
                  </StyledText>
                </Show>
                <Show when={!!purchaseProducts?.offerExpiresAt && isTimerOnTop}>
                  <LinearGradient
                    end={{ x: 1, y: 0.5 }}
                    start={{ x: 0, y: 0.5 }}
                    style={styles.gradient}
                    colors={[
                      '#FFFFFF00',
                      '#FFFFFF4D',
                      '#FFFFFF4D',
                      '#FFFFFF00',
                    ]}
                  >
                    <OfferCountdown
                      timeInMs={offerEndTime - Date.now()}
                      onTimeEnd={onTimeEnd}
                    />
                  </LinearGradient>
                </Show>
              </View>
            </View>
          ) : (
            <LinearGradient
              colors={['#0505050D', '#0505059E', '#050505CC', '#050505']}
              end={{ x: 0.5, y: 1 }}
              locations={[0, 0.2, 0.3, 1]}
              start={{ x: 0.5, y: 0 }}
              style={styles.gradientOverlay}
            >
              <FastImage
                source={require('@images/common/golden-crown.webp')}
                style={styles.crown}
              />
              <StyledText style={styles.offText} variant="h-xxl">
                {showClaimText ? 'Claim your' : offPercentage}
              </StyledText>
              <Show when={isPremium}>
                <StyledText style={styles.premiumText} variant="h-xxl">
                  {showClaimText ? offPercentage : `Premium`}
                </StyledText>
              </Show>
              <Show when={!!purchaseProducts?.offerExpiresAt && isTimerOnTop}>
                <LinearGradient
                  colors={['#FFFFFF00', '#FFFFFF4D', '#FFFFFF4D', '#FFFFFF00']}
                  end={{ x: 1, y: 0.5 }}
                  start={{ x: 0, y: 0.5 }}
                  style={styles.gradient}
                >
                  <OfferCountdown
                    timeInMs={offerEndTime - Date.now()}
                    onTimeEnd={onTimeEnd}
                  />
                </LinearGradient>
              </Show>
            </LinearGradient>
          )}
        </View>
        <View style={styles.bottomContainer}>
          <View style={styles.offerings}>{renderedOffering}</View>
          <Show when={(purchaseProducts?.productDetails.length ?? 0) > 1}>
            <View style={styles.plansWrap}>{renderedProducts}</View>
          </Show>
          <View style={styles.buttonWrap}>
            <PrimaryButton
              isLoading={loading}
              label={buttonLabel}
              icon={
                <FastImage
                  source={require('@images/monetization/crown-white.webp')}
                  style={styles.crownIcon}
                />
              }
              onPress={onPressBuyButton}
            />
            <Show when={(purchaseProducts?.productDetails.length ?? 0) === 1}>
              <View style={styles.originalPriceWrapper}>
                <StyledText style={styles.originalPriceTitle} variant="c1-m">
                  Original price ₹
                  <StyledText style={styles.originalPricePrice} variant="c1-m">
                    {selectedBasePlan?.priceBeforeDiscount}
                  </StyledText>
                </StyledText>
              </View>
            </Show>
          </View>
          <Show when={!!purchaseProducts?.offerExpiresAt && !isTimerOnTop}>
            <Timer
              color={colors.common.white}
              timeInMs={offerEndTime - Date.now()}
              onTimeEnd={onTimeEnd}
            />
          </Show>
        </View>
      </View>
      {/* Modals */}
      <PaymentPendingModal
        isModalVisible={pendingModalVisivle}
        onClose={() => {
          setPendingModalVisivle(false);
        }}
      />
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={successWithInfoModalVisible}
      >
        <PaymentSuccessWithInfoModal
          groupType={selectedBasePlan?.groupType ?? ''}
          onPressFooterButton={onPressSuccessModalActionButton}
        />
      </Modal>
    </ScreenFrame>
  );
};

const PriceInfoCard = ({
  title,
  duration,
  isSelected,
  offerPrice,
  originalPrice,
  onPressCard,
}: PriceCardInfoProps) => {
  return (
    <Pressable
      style={[styles.planCardWrap, isSelected && styles.planCardSelected]}
      onPress={onPressCard}
    >
      <View>
        <StyledText style={styles.whiteText} variant="h2">
          {title}
        </StyledText>
        <StyledText style={styles.offeringTitle} variant="b2-m">
          {duration}
        </StyledText>
      </View>
      <View>
        <StyledText
          style={isSelected ? styles.greenText : styles.whiteText}
          variant="h2"
        >
          {`₹${offerPrice}`}
        </StyledText>
        <StyledText style={styles.priceCardOriginalPrice} variant="b2-m">
          {`₹${originalPrice}`}
        </StyledText>
      </View>
    </Pressable>
  );
};

export default OffersScreen;

export const Timer = React.memo(
  ({
    timeInMs,
    onTimeEnd,
    color,
    prefix,
  }: {
    timeInMs: number;
    onTimeEnd: () => void;
    color?: string;
    prefix?: string;
  }) => {
    const [remainingTime, setRemainingTime] = useState(timeInMs);
    useEffect(() => {
      setRemainingTime(timeInMs);
    }, [timeInMs]);

    useEffect(() => {
      const interval = setInterval(() => {
        setRemainingTime((prev) => {
          const newTime = prev - 1000;
          if (newTime <= 0) {
            onTimeEnd && onTimeEnd();
            return 0;
          }
          return newTime;
        });
      }, 1000);

      return () => clearInterval(interval);
    }, [onTimeEnd]);

    const time = useMemo(() => {
      const hours = Math.floor(remainingTime / 3600000);
      const minutes = Math.floor((remainingTime % 3600000) / 60000);
      const seconds = Math.floor((remainingTime % 60000) / 1000);
      return { hours, minutes, seconds };
    }, [remainingTime]);

    const formatTime = (value: number) => value.toString().padStart(2, '0');

    return (
      <StyledText
        style={{ color: color || colors.typography.onyx, textAlign: 'center' }}
        variant="c1"
      >
        {prefix || '⏳ Offer ends in '}
        {time.hours}:{formatTime(time.minutes)}:{formatTime(time.seconds)} Hrs
      </StyledText>
    );
  }
);
