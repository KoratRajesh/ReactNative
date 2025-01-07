import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  View,
} from 'react-native';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';

import { CardContent, Fab } from './components';
import * as Haptics from 'expo-haptics';
import { ScrollIndicator, Show } from '@components';

import {
  useFetchAvailableItems,
  useFetchOfferLimits,
  useScrollPercent,
} from '@hooks';

import styles from './styles';
import { colors } from '@foundation';

import type { PendingMatchRef, Props } from './types';
import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import { ActionModal } from './components';

import { useNavigation } from '@react-navigation/native';
import { PaymentInvoiceModal } from '../../monetization';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { MatchSuggestionScreenNavigationProp } from '@navigation/flows/PostOnboarding/screens/MatchRec/types';
import { ScrollHandlerProvider } from '@navigation/flows/PostOnboarding/providers';
import { ScrollHandlerProviderValueContext } from '@navigation/flows/PostOnboarding/providers/ScrollHandlerProvider/ScrollHandlerProvider';
import { OfferVisibleOn, PurchasableGroupTypes } from '@types';
import AnimatedPicTileHeader from '../AnimatedPicTileHeader';

const PendingMatchCard = forwardRef<PendingMatchRef, Props>(
  (
    {
      data,
      variant,
      onAction,
      openUgcSheet,
      openVerifiedSheet,
      onReportPress,
      switchToCustomState,
      matchType,
      profileNudgePrompted = false,
    },
    ref
  ) => {
    const scrollRef = useRef<ScrollView>(null);

    const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
    const [yOffset, setYOffset] = useState(0);

    // const [showGuide, setShowGuide] = useState(false);

    const [type, setType] = useState<PurchasableGroupTypes | ''>('');
    const [invoiceTitle, setInvoiceTitle] = useState('');

    const { navigate } = useNavigation<MatchSuggestionScreenNavigationProp>();

    const scrollFunctions = useContext(ScrollHandlerProviderValueContext);
    const { data: offerLimits } = useFetchOfferLimits();

    const commonMixPanelProperties = useMemo(
      () => ({
        otherUserId: data.otherUserProfile.userId,
        screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
      }),
      [data.otherUserProfile.userId, variant]
    );

    const onOfferPaymentSuccess = useCallback(
      (
        type: PurchasableGroupTypes | '',
        label: string,
        didBuyAnything: boolean
      ) => {
        if (didBuyAnything) {
          setType(type);
          setInvoiceTitle(label);
        }
      },
      []
    );

    const { data: purchasedItemsDetails } = useFetchAvailableItems();

    const onPaymentSuccess = useCallback(
      (
        type: PurchasableGroupTypes | '',
        label: string,
        didBuyAnything: boolean
      ) => {
        if (didBuyAnything) {
          setType(type);
          setInvoiceTitle(label);
        } else {
          if (
            (offerLimits?.availableTriggerLimits?.premiumOffers ?? 0) > 0 &&
            !offerLimits?.idsRef.has(data.otherUserProfile.userId) &&
            !purchasedItemsDetails?.hasPremium
          ) {
            setTimeout(() => {
              navigate('PremiumDiscount', {
                groupType: 'SUPERLIKE',
                fromScreen: OfferVisibleOn.MATCH_REC,
                matchId: data.otherUserProfile.userId,
                onSuccess: onOfferPaymentSuccess,
              });
            }, 1000);
          }
        }
      },
      [
        data.otherUserProfile.userId,
        navigate,
        offerLimits,
        onOfferPaymentSuccess,
        purchasedItemsDetails?.hasPremium,
      ]
    );

    const floatingButtonOpacity = useSharedValue(1);
    const actionModalOpacity = useSharedValue(0);
    const showActionModal = () => {
      actionModalOpacity.value = 1;
    };
    const hideActionModal = useCallback(() => {
      actionModalOpacity.value = withTiming(0, { duration: 100 });
    }, [actionModalOpacity]);
    // const onScroll = (e) => {
    //   if (focused) return;
    //   const y = e.nativeEvent.contentOffset.y;
    //   if (y > scrollValue && headerVisible && y > headerHeight / 2) {
    //     Animated.spring(animation, {
    //       toValue: 0,
    //       useNativeDriver: true,
    //       bounciness: 0,
    //     }).start();
    //     headerVisible = false;
    //   }
    //   if (y < scrollValue && !headerVisible) {
    //     Animated.spring(animation, {
    //       toValue: 1,
    //       useNativeDriver: true,
    //       bounciness: 0,
    //     }).start();
    //     headerVisible = true;
    //   }
    //   scrollValue = y;
    // };

    const { scrollPercent, updateScrollPercent } = useScrollPercent({
      onUpdate: (percent) => {
        const isVisible = percent < 85;
        floatingButtonOpacity.value = withTiming(isVisible ? 1 : 0, {
          duration: 100,
        });
      },
    });

    const schmoozeMatch = (floatingButton: boolean) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const action =
        data.matchUserActions.compliments.length > 0
          ? 'Complimented'
          : data.matchUserActions.isSuperliked
          ? 'Supervibed'
          : 'Liked';
      if (floatingButton) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchRecCard,
          eventName: 'Reaction Floating Action Button',
          properties: {
            otherUserId: data.otherUserProfile.userId,
            button: 'schmooze',
            action,
            screen:
              variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
            matchType:
              variant == 'blue'
                ? 'schmoozed_you'
                : matchType === 'pending'
                ? 'match_rec'
                : 'u1_match_rec',
          },
        });
      } else {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchRecCard,
          eventName: 'Schmooze Button',
          properties: {
            otherUserId: data.otherUserProfile.userId,
            action,
            screen:
              variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
            matchType:
              variant == 'blue'
                ? 'schmoozed_you'
                : matchType === 'pending'
                ? 'match_rec'
                : 'u1_match_rec',
          },
        });
      }
      hideActionModal();
      if (switchToCustomState) {
        primitiveStorage.set(
          MetaInfoStorageKeys.TempMatchCountSnapshot,
          MemeSwipeCountManager.swipeCount
        );
      }
      onAction('schmooze');
    };

    const snoozeMatch = async (floatingButton: boolean) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Snooze Button',
        properties: {
          ...commonMixPanelProperties,
          button: 'snooze',
          screen:
            variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
          matchType:
            variant == 'blue'
              ? 'schmoozed_you'
              : matchType === 'pending'
              ? 'match_rec'
              : 'u1_match_rec',
        },
      });
      if (floatingButton) {
        // AnalyticsManager.logEvent({
        //   eventType: EventEnum.MatchRecCard,
        //   eventName: 'Reaction Floating Action Button',
        //   properties: {
        //     ...commonMixPanelProperties,
        //     button: 'snooze',
        //     screen:
        //       variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
        //   },
        // });
      } else {
        // AnalyticsManager.logEvent({
        //   eventType: EventEnum.MatchRecCard,
        //   eventName: 'Snooze Button',
        //   properties: commonMixPanelProperties,
        // });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      hideActionModal();
      onAction('snooze');
    };

    const navigateToPricing = useCallback(
      (groupType: PurchasableGroupTypes) => {
        navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType,
            isSwipeable: false,
            onSuccess: onPaymentSuccess,
          },
        });
      },
      [navigate, onPaymentSuccess]
    );

    const superVibeMatch = useCallback(
      async (floatingButton: boolean) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        if (floatingButton) {
          AnalyticsManager.logEvent({
            eventType: EventEnum.MatchRecCard,
            eventName: 'Reaction Floating Action Button',
            properties: {
              ...commonMixPanelProperties,
              button: 'superlike',
              matchType:
                variant == 'blue'
                  ? 'schmoozed_you'
                  : matchType === 'pending'
                  ? 'match_rec'
                  : 'u1_match_rec',
            },
          });
        } else {
          AnalyticsManager.logEvent({
            eventType: EventEnum.MatchRecCard,
            eventName: 'Superlike Button',
            properties: {
              ...commonMixPanelProperties,
              matchType:
                variant == 'blue'
                  ? 'schmoozed_you'
                  : matchType === 'pending'
                  ? 'match_rec'
                  : 'u1_match_rec',
            },
          });
        }
        if (
          purchasedItemsDetails &&
          purchasedItemsDetails?.itemsAvailable.superlike > 0
        ) {
          onAction('superlike');
        } else {
          navigateToPricing('SUPERLIKE');
        }
      },
      [
        commonMixPanelProperties,
        matchType,
        navigateToPricing,
        onAction,
        purchasedItemsDetails,
        variant,
      ]
    );

    const actionModalStyle = useAnimatedStyle(() => {
      return {
        display: actionModalOpacity.value === 0 ? 'none' : 'flex',
        opacity: actionModalOpacity.value,
      };
    }, []);

    const scrollToTop = useCallback((animated: boolean) => {
      scrollRef.current?.scrollTo({ y: 0, animated });
    }, []);

    const onPressHeader = useCallback(() => {
      scrollToTop(true);
    }, [scrollToTop]);

    const onCloseActionModal = () => {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.MatchRecCard,
      //   eventName: 'Close Reaction Options Button',
      //   properties: commonMixPanelProperties,
      // });
      hideActionModal();
    };

    // const onPressGuideModal = () => {
    //   setShowGuide(false);
    // };

    useEffect(() => {
      if (!!type && !!invoiceTitle) {
        setIsInvoiceModalVisible(true);
      }
    }, [invoiceTitle, type]);

    useImperativeHandle(
      ref,
      () => {
        return {
          supervibeMatch: () => superVibeMatch(true),
          navigateToPricing,
          scrollToTop: (animated: boolean) => {
            scrollRef.current?.scrollTo({ y: 0, animated });
          },
          handleModalToggle: () => {
            if (actionModalOpacity.value === 1) {
              hideActionModal();
            }
          },
        };
      },
      [
        actionModalOpacity.value,
        hideActionModal,
        navigateToPricing,
        superVibeMatch,
        scrollRef,
      ]
    );

    const onScrollBeginDrag = useCallback(() => {
      if (scrollFunctions?.collapseHeader) {
        AnalyticsManager.logEvent({
          eventName: 'Collapse Compliment Card',
          eventType: EventEnum.MatchRecCard,
          properties: { action: 'drag' },
        });
        scrollFunctions.collapseHeader();
      }
      hideActionModal();
    }, [hideActionModal, scrollFunctions]);

    const onScrollEndDrag = useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        if (!scrollFunctions?.expandHeader) return;
        const currentOffset = e.nativeEvent.contentOffset.y;

        if (yOffset == 0 && currentOffset <= 0) {
          if (scrollFunctions?.expandHeader) {
            AnalyticsManager.logEvent({
              eventName: 'Expand Compliment Card',
              eventType: EventEnum.MatchRecCard,
              properties: { action: 'drag' },
            });
            scrollFunctions.expandHeader();
          }
        }
      },
      [scrollFunctions, yOffset]
    );

    const onMomentumScrollEnd = useCallback(
      (e: NativeSyntheticEvent<NativeScrollEvent>) => {
        setYOffset(Math.max(e.nativeEvent.contentOffset.y, 0));
        const yScroll = e.nativeEvent.contentOffset.y;
        if (yScroll <= 0) {
          scrollFunctions?.expandHeader();
        }
      },
      [scrollFunctions]
    );

    const onPressFab = () => {
      showActionModal();
    };

    return (
      <Reanimated.View
        style={[
          styles.wrapper,
          {
            backgroundColor:
              variant === 'blue'
                ? colors.background.arcticBlue
                : colors.common.transparent,
          },
        ]}
      >
        <Show when={matchType ? matchType === 'schmooze' : false}>
          <AnimatedPicTileHeader
            isSuperliked={data.matchUserActions.isSuperliked}
            name={data.otherUserProfile.firstName}
            variant={variant}
            compliment={
              data.matchUserActions.compliments.length > 0
                ? data.matchUserActions.compliments[0]
                : null
            }
            onPressHeader={onPressHeader}
          />
        </Show>
        <ScrollView
          ref={scrollRef}
          bounces={false}
          scrollEventThrottle={8}
          showsVerticalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumScrollEnd}
          onScroll={updateScrollPercent}
          onScrollBeginDrag={onScrollBeginDrag}
          onScrollEndDrag={onScrollEndDrag}
          onTouchStart={hideActionModal}
        >
          <CardContent
            data={data}
            matchType={matchType}
            openUgcSheet={openUgcSheet}
            openVerifiedSheet={openVerifiedSheet}
            profileNudgePrompted={profileNudgePrompted}
            schmoozeMatch={() => schmoozeMatch(false)}
            scrollPercent={scrollPercent}
            snoozeMatch={() => snoozeMatch(false)}
            superVibeMatch={() => superVibeMatch(false)}
            variant={variant}
            onReportPress={onReportPress}
          />
        </ScrollView>
        <Show when={variant === 'green'}>
          <View style={styles.scrollIndicatorWrapper}>
            <ScrollIndicator scrollPercentProgress={scrollPercent} />
          </View>
        </Show>
        <Fab
          floatingButtonOpacity={floatingButtonOpacity}
          onModalPress={onPressFab}
        />
        <Reanimated.View style={actionModalStyle}>
          <ActionModal
            isPendingMatchRec={variant === 'green' && matchType === 'pending'}
            opacity={actionModalOpacity}
            onClose={onCloseActionModal}
            onSchmoozePress={() => schmoozeMatch(true)}
            onSnoozePress={() => snoozeMatch(true)}
            onSupervibePress={() => superVibeMatch(true)}
          />
        </Reanimated.View>
        <Modal transparent animationType="fade" visible={isInvoiceModalVisible}>
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        </Modal>
      </Reanimated.View>
    );
  }
);

const PendingMatchCardWithProvider = forwardRef<PendingMatchRef, Props>(
  (props, ref) => {
    return (
      <ScrollHandlerProvider>
        <PendingMatchCard ref={ref} {...props} />
      </ScrollHandlerProvider>
    );
  }
);

export default PendingMatchCardWithProvider;
