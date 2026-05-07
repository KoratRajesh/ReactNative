import { AnalyticsManager, EventEnum } from '@managers';
import {
  AppState,
  AppStateStatus,
  Dimensions,
  ImageBackground,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  ArrowDivider,
  CrossIcon,
  PrimaryButton,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import {
  LoaderModal,
  PaymentFailedModal,
  PaymentPendingModal,
  PaymentSuccessWithInfoModal,
  SaveChip,
  TermsOfUseModal,
} from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components';
import { ProductDetails, PurchaseDropOffPayload } from '@api/v1/products/types';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  RouteProp,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { debounce, getAge } from '@utils';
import {
  getMetricsFromLabel,
  getSelectedPlanIdsForFlow,
  getUniqueSkusForFlow,
} from '@navigation/flows/PostOnboarding/screens/Monetization/utils';
import {
  useFetchAvailableItems,
  useFetchSingleFlowProducts,
  usePurchaseDropOffMutation,
  useUserDetailsQuery,
} from '@hooks';
import {
  useOfferUtils,
  usePurchaseHandler,
} from '@navigation/flows/PostOnboarding/screens/Monetization/hooks';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import PriceCard from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/components/PriceCard';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { Profile } from '@api/v3/matches/types';
import { SelectedPlan } from '@navigation/flows/PostOnboarding/screens/Monetization/screens/Pricing/types';
import { fetchProducts } from 'react-native-iap';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SearchBottomTab } from '@components/oasis/Icon/Search/SearchIcon';

const NewAiProfileRevealView = ({
  route,
}: {
  route: RouteProp<{
    params: {
      profile: Profile;
      onBackPress: () => void;
      flow?: string;
      props?: Record<string, unknown>;
      query?: string;
    };
  }>;
}) => {
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  const { profile, onBackPress, flow, props, query } = route.params;
  console.log('>>profile', profile);
  const { data: products } = useFetchSingleFlowProducts({
    flowName: ProductFlow.PurchaseFlow,
  });

  const item = useMemo(() => {
    const flowDetails =
      products?.data?.flowDetails?.[ProductFlow.PurchaseFlow] ?? [];
    return flowDetails.find(
      (i) => i.screenName === 'PURCHASE_FLOW__U1_AI_SEARCH_REVEAL'
    );
  }, [products]);

  const abExperiment = useMemo(() => {
    return item?.abExperiment;
  }, [item]);

  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [pendingModalVisivle, setPendingModalVisivle] = useState(false);
  const [errorModalVisivle, setErrorModalVisivle] = useState(false);
  const [successWithInfoModalVisible, setSuccessWithInfoModalVisible] =
    useState(false);
  const [hasInitiatedPurchase, setHasInitiatedPurchase] = useState(false);

  const purchaseTrackerRef = useRef(false);
  const isPaymentInPending = useRef(false);
  const loaderLottieRef = useRef<AnimatedLottieView>(null);
  const { mutateAsync: markPurchaseDropoff } = usePurchaseDropOffMutation({});
  const { data: purchasedItemsDetails } = useFetchAvailableItems();
  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
  const itemsFetchRef = useRef(false);

  const [termsOfUseVisible, setTermsOfUseVisible] = useState(false);
  const openTermsOfUseModal = useCallback(() => setTermsOfUseVisible(true), []);
  const closeTermsOfUseModal = useCallback(
    () => setTermsOfUseVisible(false),
    []
  );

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
  }, [totalBackgroundTime]);

  const screenStartTimeRef = useRef<number>(0);
  useFocusEffect(
    useCallback(() => {
      if (!screenStartTimeRef.current) screenStartTimeRef.current = Date.now();
    }, [])
  );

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
      const { productDetails: planDetails } = selectedPlans[0] || {};
      if (planDetails && item) {
        const dropOffPayload: PurchaseDropOffPayload = {
          drop_off_type,
          flow_name: ProductFlow.PurchaseFlow,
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
          screen_name: item.screenName ?? '',
          source_name: 'Global Ai Search',
          time_spent_ms,
        };
        if (!isPaymentInPending.current) {
          markPurchaseDropoff({ payload: dropOffPayload });
        }
      }
    },
    [item, markPurchaseDropoff, selectedPlans, totalBackgroundTime]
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

  const logErrorEvents = useCallback(
    (eventName: string, properties?: Record<string, string>) => {
      const screen = item?.templateDetails?.headerText ?? '';
      const commonProps = {
        screen,
        source: 'Global Ai Search',
        price: selectedPlans[0]?.productDetails?.price ?? 0,
        groupType: selectedPlans[0]?.productDetails?.groupType,
        ...(flow ? { flow } : {}),
        ...(props ?? {}),
      };
      AnalyticsManager.logEvent({
        eventType: EventEnum.PaymentFailedPopup,
        eventName,
        properties: { ...commonProps, ...(properties ?? {}) },
      });
    },
    [item, selectedPlans, flow, props]
  );

  const offerType = useMemo(
    () =>
      products?.data?.profileLandingConfig?.premiumOfferBubbleMeta?.offerType ??
      '',
    [products?.data?.profileLandingConfig?.premiumOfferBubbleMeta]
  );

  const logPurchaseScreenEvents = useCallback(
    (
      eventName: string,
      properties?: Record<string, string | number | boolean>
    ) => {
      const screen = item?.templateDetails?.headerText ?? '';
      const commonProps = {
        screen,
        source: 'Global Ai Search',
        offerType,
        screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
        screen_ab_exp_name: abExperiment?.abExpName ?? '',
        screen_ab_platform: abExperiment?.abPlatform ?? '',
        ...(flow ? { flow } : {}),
        ...(props ?? {}),
      };
      AnalyticsManager.logEvent({
        eventType: EventEnum.PurchaseOptionsScreen,
        eventName,
        properties: { ...commonProps, ...(properties ?? {}) },
      });
    },
    [abExperiment, item, offerType, flow, props]
  );

  const paymentSuccessBalance = useMemo(() => {
    const groupType = selectedPlans[0]?.productDetails?.groupType;
    if (!groupType) return undefined;
    const itemsAvailable = purchasedItemsDetails?.itemsAvailable;
    switch (groupType) {
      case 'TWO_X_MEMES':
        return itemsAvailable?.twoXMemes ?? 0;
      case 'READ_RECEIPT':
        return itemsAvailable?.readReceipt ?? 0;
      default:
        return undefined;
    }
  }, [selectedPlans, purchasedItemsDetails?.itemsAvailable]);

  const paymentSuccessInfoTitle = useMemo(() => {
    const productDetails = selectedPlans[0]?.productDetails;
    if (!productDetails) return '';
    const { labelCount, label, groupType } = productDetails;
    switch (groupType) {
      case 'SHORTCUT_PROFILE':
        return `You bought ${labelCount} Shortcut profiles`;
      case 'BOOST_PROFILE':
        return `You bought ${labelCount} Profile Boost`;
      case 'UNDO_SNOOZE':
        return `You bought ${labelCount} Undo Snoozes`;
      case 'TWO_X_MEMES':
        return `You bought 2x Memes for ${labelCount} ${label}`;
      case 'READ_RECEIPT':
        return `You bought ${labelCount} Read receipts`;
      default:
        return `You bought ${labelCount} ${label}`;
    }
  }, [selectedPlans]);

  const onPressSuccessModalActionButton = () => {
    setSuccessWithInfoModalVisible(false);
    setTimeout(() => {
      navigation.goBack();
    }, 200);
    setTimeout(() => {
      onBackPress?.();
    }, 500);
  };

  const debouncedErrorEvent = useMemo(
    () =>
      debounce(
        'error-event',
        (error: string, errorCode: string) =>
          logErrorEvents('Appeared', {
            reason: error ?? '',
            errorCode,
          }),
        1000
      ),
    [logErrorEvents]
  );

  useEffect(() => {
    if (item && selectedPlans.length === 0) {
      const { selectedPlanIds } = getSelectedPlanIdsForFlow([
        item.productDetails,
      ]);
      setSelectedPlans(selectedPlanIds);
    }
  }, [item, selectedPlans.length]);

  useEffect(() => {
    if (item && !itemsFetchRef.current) {
      const uniqueSkus = getUniqueSkusForFlow([item]);
      fetchProducts({ skus: uniqueSkus.consumable });
      itemsFetchRef.current = true;
    }
  }, [item]);

  // Log screen opened event
  const screenOpenedEventRef = useRef(false);
  useEffect(() => {
    if (item && !screenOpenedEventRef.current) {
      screenOpenedEventRef.current = true;
      setTimeout(() => {
        logPurchaseScreenEvents('Opened');
      }, 300);
    }
  }, [item, logPurchaseScreenEvents]);

  const onSelectPlan = useCallback(
    (plan: ProductDetails, label: string, productDetails: ProductDetails) => {
      const { validityCount, validityType } = getMetricsFromLabel(label);

      // Log option selected event
      logPurchaseScreenEvents('Option Selected', {
        validityCount,
        validityType,
        groupType: productDetails?.groupType,
        product_sku_id: productDetails?.productSkuId,
        base_plan_identifier: plan.basePlanIdentifier,
        price: productDetails?.price ?? 0,
      });

      setSelectedPlans([
        {
          id: plan.basePlanIdentifier,
          label,
          productDetails,
          isDisabled: plan.isDisabled,
          price: plan.price,
          selectedOfferId: plan.offerIdentifier,
          validityType: plan.validityType,
        },
      ]);
    },
    [logPurchaseScreenEvents]
  );

  const { offerSignatures } = useOfferUtils({
    flowName: ProductFlow.PurchaseFlow,
  });

  const isIosSubscriptionOffersEnabled = useMemo(() => {
    if (Platform.OS === 'android') return true;
    return products?.data.isIosSubscriptionOffersEnabled ?? false;
  }, [products?.data.isIosSubscriptionOffersEnabled]);

  const onSuccess = useCallback(() => {
    setLoading(false);
    purchaseTrackerRef.current = true;
    const selectedPlan = selectedPlans[0];
    if (selectedPlan) {
      const { validityCount, validityType } = getMetricsFromLabel(
        selectedPlan.label
      );
      AnalyticsManager.logEvent({
        eventType: EventEnum.PaymentSuccessPopup,
        eventName: 'Appeared',
        properties: {
          validityCount,
          validityType,
          groupType: selectedPlan.productDetails?.groupType,
          product_sku_id: selectedPlan.productDetails?.productSkuId,
          base_plan_identifier: selectedPlan.productDetails?.basePlanIdentifier,
          source: 'Global Ai Search',
          price: selectedPlan.productDetails?.price ?? 0,
          screen_ab_exp_variant: abExperiment?.abExpVariant ?? '',
          screen_ab_exp_name: abExperiment?.abExpName ?? '',
          screen_ab_platform: abExperiment?.abPlatform ?? '',
          ...(flow ? { flow } : {}),
          ...(props ?? {}),
        },
      });
    }
    setSuccessWithInfoModalVisible(true);
  }, [selectedPlans, abExperiment, flow, props]);

  const onError = useCallback(
    (error: string, pending: boolean, errorCode: string) => {
      if (error) {
        isPaymentInPending.current = pending;
        debouncedDropOff(errorCode);
        setLoading(false);
        if (pending) {
          setPendingModalVisivle(true);
          logErrorEvents('Payment pending', {
            reason: error ?? '',
            errorCode,
          });
          return;
        }
        debouncedErrorEvent(error, errorCode);
        if (errorCode !== 'E_USER_CANCELLED') {
          setErrorModalVisivle(true);
        } else {
          purchaseTrackerRef.current = false;
          setErrorModalVisivle(false);
        }
      }
    },
    [debouncedDropOff, debouncedErrorEvent, logErrorEvents]
  );

  const { initiatePurchase, initiateSubscription } = usePurchaseHandler(
    {
      baseplanId: selectedPlans[0]?.id ?? '',
      skuId: selectedPlans[0]?.productDetails?.productSkuId ?? '',
      skuType: selectedPlans[0]?.productDetails?.type ?? '',
    },
    selectedPlans[0]?.productDetails?.isOffer ? 'offer' : 'normal',
    onSuccess,
    onError,
    'Schmoozed You Screen'
  );

  const onPressPurchase = useCallback(async () => {
    const selectedPlan = selectedPlans[0];
    if (!selectedPlan) return;

    const { productDetails, id, label, selectedOfferId } = selectedPlan;
    const { validityCount, validityType } = getMetricsFromLabel(label);
    const productSkuId = productDetails?.productSkuId ?? '';
    setHasInitiatedPurchase(true);

    logPurchaseScreenEvents('Buy Button', {
      groupType: productDetails?.groupType,
      validityCount,
      validityType,
      product_sku_id: productSkuId,
      base_plan_identifier: id,
      price: productDetails?.price ?? 0,
    });

    if (productDetails?.type === 'SUBSCRIPTION') {
      const isOffer = productDetails.isOffer;
      if (isOffer && isIosSubscriptionOffersEnabled && Platform.OS === 'ios') {
        const offerIdentifier = productDetails.offerIdentifier;
        const offerCode = productDetails.offerCode;
        const offerType = productDetails.offerType;

        if (offerType === 'CUSTOM_CODE' && offerCode) {
          Linking.openURL(
            `https://apps.apple.com/redeem/?ctx=offercodes&id=1551217274&code=${offerCode}`
          );
        } else if (
          offerType === 'PROMOTIONAL' &&
          offerIdentifier &&
          offerSignatures
        ) {
          const iosOfferDetails = offerSignatures[offerIdentifier];
          setLoading(true);
          initiateSubscription(
            productSkuId,
            id,
            selectedOfferId ?? undefined,
            iosOfferDetails
          );
        }
      } else {
        setLoading(true);
        initiateSubscription(productSkuId, id, selectedOfferId ?? undefined);
      }
    } else {
      setLoading(true);
      initiatePurchase(productSkuId);
    }
  }, [
    selectedPlans,
    isIosSubscriptionOffersEnabled,
    offerSignatures,
    initiateSubscription,
    initiatePurchase,
    logPurchaseScreenEvents,
  ]);

  const hasAnyInfoContent = useMemo(() => {
    return (
      item?.productDetails?.some((item) => !!item?.lastPurchasedText) ?? false
    );
  }, [item?.productDetails]);

  const renderedPlans = useMemo(() => {
    return item?.productDetails.map((sku) => {
      const isItemSelected = selectedPlans.some(
        (plan) => plan.id === sku.basePlanIdentifier
      );
      return (
        <View
          key={sku.basePlanIdentifier}
          style={{ marginRight: dimensions[4] }}
        >
          <PriceCard
            discountText={sku.discountText}
            flow="pricing"
            forceShowInfoWrapper={hasAnyInfoContent}
            groupType={sku.groupType}
            isSelected={isItemSelected}
            plan={sku}
            type={sku.type}
            setButtonLabel={(plan, label) => {
              onSelectPlan(
                plan,
                label,
                item.productDetails.filter(
                  (i) => i.basePlanIdentifier === plan.basePlanIdentifier
                )[0]
              );
            }}
          />
          <Show when={sku.discountPercentage > 0}>
            <View
              style={{ alignSelf: 'center', position: 'absolute', top: -6 }}
            >
              <SaveChip percentage={sku.discountPercentage} />
            </View>
          </Show>
        </View>
      );
    });
  }, [item?.productDetails, onSelectPlan, selectedPlans, hasAnyInfoContent]);
  const { bottom } = useSafeAreaInsets();
  const templateDetails = useMemo(() => {
    return item?.templateDetails;
  }, [item]);
  const { data: usersData } = useUserDetailsQuery();
  return (
    <ScreenFrame>
      <View
        style={{
          backgroundColor: colors.background.tidalGreen,
          flex: 1,
        }}
      >
        <Header />
        {!!query && (
          <View
            style={{
              backgroundColor: colors.primary.blueShadesBlue_1,
              padding: dimensions[4],
            }}
          >
            <View style={{ flexDirection: 'row' }}>
              <SearchBottomTab
                color={colors.background.tidalGreen}
                size={dimensions[4]}
                sparkleColor={colors.background.tidalGreen}
              />
              <StyledText
                variant="c1-m"
                style={{
                  color: colors.background.tidalGreen,
                  marginLeft: dimensions[1],
                }}
              >
                YOU SEARCHED
              </StyledText>
            </View>
            <StyledText
              variant="b1-m"
              style={{
                color: colors.typography.typoWhite,
                marginTop: dimensions[1],
              }}
            >
              {query}
            </StyledText>
          </View>
        )}
        <ScrollView>
          <View
            style={{
              width: '90%' as const,
              aspectRatio: 0.751,
              borderRadius: 20,
              overflow: 'hidden' as const,
              marginHorizontal: dimensions[4],
            }}
          >
            <FastImage
              source={{ uri: profile.profilePhotoUrlMiniView }}
              style={{
                flex: 1,
                width: '100%' as const,
                height: '100%' as const,
                backgroundColor: colors.background.tidalGreen,
              }}
            />
            <LinearGradient
              end={{ x: 0.5, y: 1 }}
              locations={[0, 0.7764, 0.8959, 1]}
              start={{ x: 0.5, y: 0 }}
              colors={[
                'rgba(0, 0, 0, 0)',
                'rgba(0, 0, 0, 0)',
                'rgba(0, 0, 0, 0.7)',
                'rgba(0, 0, 0, 0.8)',
              ]}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
              }}
            />
            <View
              style={{
                position: 'absolute',
                bottom: dimensions[4],
                left: dimensions[4],
                zIndex: 1,
                // flexDirection: 'row',
                // alignItems: 'center',
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <StyledText
                  numberOfLines={1}
                  style={styles.itemNameText}
                  variant="h3"
                >
                  {profile.firstName}, {getAge(new Date(profile.dob))}
                </StyledText>
                {profile.isProfileVerified ? (
                  <FastImage
                    source={require('@images/profile-verification-screen/verified-icon.webp')}
                    style={{
                      aspectRatio: 1,
                      marginLeft: dimensions[2],
                      marginTop: dimensions[0.5],
                      width: dimensions[4],
                    }}
                  />
                ) : null}
              </View>
              <View
                style={{
                  marginTop: dimensions[2],
                  alignSelf: 'flex-start',
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                {!!profile.pronouns && profile.pronouns.length > 0 && (
                  <StyledText
                    numberOfLines={1}
                    variant="c1-m"
                    style={{
                      paddingHorizontal: dimensions[2],
                      paddingVertical: dimensions[1],
                      borderRadius: borderRadii.md,
                      color: colors.monoVariants.chillGrey_5,
                      backgroundColor: colors.monoVariants.chipBackground,
                      marginRight: dimensions[2],
                    }}
                  >
                    {profile.pronouns?.[0]}
                  </StyledText>
                )}
                {!!profile.locationText && (
                  <StyledText
                    numberOfLines={1}
                    variant="c1-m"
                    style={{
                      paddingHorizontal: dimensions[2],
                      paddingVertical: dimensions[1],
                      borderRadius: borderRadii.md,
                      color: colors.monoVariants.chillGrey_5,
                      backgroundColor: colors.monoVariants.chipBackground,
                      // marginLeft:  dimensions[2],
                    }}
                  >
                    {profile.locationText}
                  </StyledText>
                )}
              </View>
            </View>
          </View>
          <View
            style={{
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              paddingBottom: dimensions[10],
              width: '100%',
              marginTop: dimensions[6],
            }}
          >
            <ImageBackground
              resizeMode="cover"
              source={require('@images/match-recommendation-screen/humor-green-gradient.webp')}
            >
              <AnimatedLottieView
                autoPlay
                loop
                source={require('@lottie/match-recommendation/vibe-check-green.json')}
                style={styles.vibeCheckLottie}
              />
              <VibeMatchSection
                matchProfilePhoto={profile.profilePhotoUrlMiniView}
                usersData={usersData}
              />
            </ImageBackground>
          </View>
          <LinearGradient
            end={{ x: 0.5, y: 1 }}
            locations={[0, 0.0552, 0.1385, 0.3024, 1]}
            start={{ x: 0.5, y: 0 }}
            colors={[
              'rgba(229, 238, 200, 0)',
              'rgba(229, 238, 200, 0.7)',
              '#E5EEC8',
              '#E5EEC8',
              '#E5EEC8',
            ]}
            style={{
              flex: 1,
              paddingBottom: dimensions[10],
              paddingTop: 60,
              marginTop: -90,
              zIndex: 1,
            }}
          >
            <View style={styles.innerWrapper}>
              <Show when={!!item}>
                <View style={{ paddingHorizontal: dimensions[5] }}>
                  <StyledText
                    variant="h2"
                    style={{
                      textAlign: 'center',
                      marginHorizontal: dimensions[6],
                    }}
                  >
                    <StyledText
                      style={{ color: colors.primary.yaleBlue }}
                      variant="h2"
                    >
                      Like this profile?
                    </StyledText>
                    <StyledText variant="h2">Reveal and Schmooze 😍</StyledText>
                  </StyledText>
                  <View
                    style={{
                      marginVertical: dimensions[5],
                      alignSelf: 'center',
                    }}
                  >
                    <ArrowDivider width={172} />
                  </View>
                  <StyledText variant="h4">
                    {templateDetails?.otherMeta?.itemSelectorText ?? ''}
                  </StyledText>
                </View>
                <ScrollView
                  horizontal
                  contentContainerStyle={styles.pricingWrapper}
                  showsHorizontalScrollIndicator={false}
                >
                  <View style={styles.plansWrapper}>{renderedPlans}</View>
                </ScrollView>
              </Show>
            </View>
          </LinearGradient>
          <View
            style={[
              styles.bottomButton,
              { paddingBottom: Math.max(bottom, dimensions[8]) },
            ]}
          >
            <PrimaryButton
              isLoading={loading}
              label={
                selectedPlans.length > 0
                  ? `${selectedPlans[0]?.label}`
                  : 'Select a plan'
              }
              onPress={onPressPurchase}
            />
            <View style={{ marginTop: dimensions[2] }}>
              {selectedPlans[0] && Platform.OS === 'android' ? (
                <Pressable
                  hitSlop={dimensions[2]}
                  onPress={openTermsOfUseModal}
                >
                  <StyledText style={styles.termsText} variant="c1-m">
                    Terms of use
                  </StyledText>
                </Pressable>
              ) : null}
            </View>
          </View>
        </ScrollView>
      </View>
      <PaymentPendingModal
        isModalVisible={pendingModalVisivle}
        onClose={() => {
          logErrorEvents('Pending, okay button');
          setPendingModalVisivle(false);
        }}
      />
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={errorModalVisivle ? hasInitiatedPurchase : false}
      >
        <PaymentFailedModal
          groupType={
            selectedPlans[0]?.productDetails?.groupType ?? 'SUBSCRIPTION'
          }
          onClose={() => {
            setErrorModalVisivle(false);
          }}
        />
      </Modal>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={successWithInfoModalVisible ? hasInitiatedPurchase : false}
      >
        <PaymentSuccessWithInfoModal
          balance={paymentSuccessBalance}
          groupType={selectedPlans[0]?.productDetails?.groupType ?? ''}
          title={paymentSuccessInfoTitle}
          onPressFooterButton={onPressSuccessModalActionButton}
        />
      </Modal>

      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={loading}
        onShow={() => loaderLottieRef.current?.play()}
      >
        <LoaderModal ref={loaderLottieRef} />
      </Modal>

      {selectedPlans[0] ? (
        <Modal statusBarTranslucent transparent visible={termsOfUseVisible}>
          <TermsOfUseModal
            buttonLabel={selectedPlans[0]?.label ?? ''}
            currentPlan={selectedPlans[0]}
            onClose={closeTermsOfUseModal}
          />
        </Modal>
      ) : null}
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 32 / 44,
    borderRadius: dimensions[1],
    borderWidth: 2,
    width: dimensions[6.5],
  },
  avatarWrapper: { flexDirection: 'row', top: 8 },
  backgroundImage: {
    bottom: dimensions[5],
    left: 0,
    opacity: 0.2,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  backgroundView: {
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  } as ViewStyle,
  bottomButton: {
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[5],
    backgroundColor: colors.common.white,
    bottom: 0,
    left: 0,
    right: 0,
  } as ViewStyle,
  centerContainer: { alignItems: 'center' },
  innerWrapper: {
    flex: 1,
    paddingTop: dimensions[4],
  },
  itemNameText: {
    color: colors.common.white,
    flexShrink: 1,
    marginTop: dimensions[1],
  },
  plansWrapper: {
    flexDirection: 'row',
  } as ViewStyle,
  pricingWrapper: {
    paddingLeft: dimensions[5],
    paddingRight: dimensions[5],
    paddingTop: dimensions[4],
  },
  termsText: {
    color: colors.typography.onyx,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  vibeCheckLottie: {
    height: dimensions[18.5],
    width: '100%',
  },
  vibeMatchWrap: {
    alignItems: 'flex-end',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[1.5],
    justifyContent: 'center',
  },
  wrapperStyle: {
    alignItems: 'center',
    alignSelf: 'center',
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[2],
    width: Dimensions.get('screen').width - 2 * (dimensions[5] + dimensions[4]),
  } as ViewStyle,
});
const assetMap = {
  green: {
    compatibilityImage: require('@images/match-recommendation-screen/humor-comp-green.webp'),
    background: require('@images/match-recommendation-screen/green-bg-doodle.webp'),
    borderColor: colors.greenShades.greenDull2,
    backgroundColor: '#DBF49F',
    wrapperBackgroundColor: colors.common.transparent,
  },
} as const;

const VibeMatchSection = ({
  matchProfilePhoto,
  usersData,
}: {
  matchProfilePhoto: string;
  usersData: { userMedia?: { photoUrl: string }[] } | undefined;
}) => {
  const currentAsset = assetMap.green;
  const selfPhotoUrl = useMemo(
    () => usersData?.userMedia?.[0]?.photoUrl ?? '',
    [usersData]
  );

  const wrapperStyle = [
    styles.wrapperStyle,
    {
      borderColor: currentAsset.borderColor,
      backgroundColor: currentAsset.wrapperBackgroundColor,
    },
  ];

  const backgroundViewStyle = [
    styles.backgroundView,
    { backgroundColor: currentAsset.backgroundColor },
  ];

  const selfAvatarStyle = StyleSheet.flatten([
    styles.avatar,
    {
      position: 'relative' as const,
      transform: [{ rotate: '-10deg' }],
      borderColor: currentAsset.backgroundColor,
    },
  ]);

  const matchAvatarStyle = StyleSheet.flatten([
    styles.avatar,
    {
      transform: [{ rotate: '10deg' }],
      borderColor: currentAsset.backgroundColor,
    },
  ]);

  return (
    <View style={wrapperStyle}>
      <View style={backgroundViewStyle} />
      <FastImage
        resizeMode="cover"
        source={currentAsset.background}
        style={styles.backgroundImage}
      />

      <View style={styles.vibeMatchWrap}>
        <View style={styles.centerContainer}>
          <View style={styles.avatarWrapper}>
            <View>
              <FastImage
                source={{ uri: selfPhotoUrl }}
                style={selfAvatarStyle}
              />
            </View>
            <View>
              <FastImage
                source={{ uri: matchProfilePhoto }}
                style={matchAvatarStyle}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

const Header = React.memo(() => {
  const { top } = useSafeAreaInsets();
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  return (
    <View
      style={{
        paddingTop: Math.max(top, dimensions[12]),
        flexDirection: 'row',
        alignItems: 'center',
        padding: dimensions[4],
      }}
    >
      <Pressable
        hitSlop={dimensions[4]}
        style={{
          borderRadius: borderRadii.full,
          borderColor: colors.greenShades.greenDull2,
          borderWidth: borderWidths.medium,
          padding: dimensions[1],
          marginRight: dimensions[4],
        }}
        onPress={() => navigation.goBack()}
      >
        <CrossIcon color={colors.primary.yaleBlue} size={20} />
      </Pressable>
      <StyledText variant="h3">Profile</StyledText>
    </View>
  );
});

export default NewAiProfileRevealView;
