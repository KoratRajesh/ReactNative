import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Modal, View } from 'react-native';
import Reanimated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { ScrollView } from 'react-native-gesture-handler';

import { CardContent, Fab } from './components';
import * as Haptics from 'expo-haptics';
import { FloatingButton, ScrollIndicator, Show } from '@components';

import {
  useFetchAvailableItems,
  useFetchOfferLimits,
  useScrollPercent,
} from '@hooks';

import styles from './styles';
import { colors, gradients } from '@foundation';

import type { PendingMatchRef, Props } from './types';
import { AnalyticsManager, EventEnum, MemeSwipeCountManager } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { ActionModal } from './components';

import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { PaymentInvoiceModal } from '../../monetization';

import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { MatchSuggestionScreenNavigationProp } from '@navigation/flows/PostOnboarding/screens/MatchRec/types';
import { OfferVisibleOn, PurchasableGroupTypes } from '@types';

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
      profileNudgePrompted = false,
    },
    ref
  ) => {
    const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
    // const [showGuide, setShowGuide] = useState(false);

    const [type, setType] = useState<PurchasableGroupTypes | ''>('');
    const [invoiceTitle, setInvoiceTitle] = useState('');

    const { navigate } = useNavigation<MatchSuggestionScreenNavigationProp>();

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
    const hideActionModal = () => {
      actionModalOpacity.value = withTiming(0, { duration: 100 });
    };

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
            },
          });
        } else {
          AnalyticsManager.logEvent({
            eventType: EventEnum.MatchRecCard,
            eventName: 'Superlike Button',
            properties: commonMixPanelProperties,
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
        navigateToPricing,
        onAction,
        purchasedItemsDetails,
      ]
    );

    const scrollRef = useRef<ScrollView>(null);

    const gradientColors =
      variant === 'blue'
        ? gradients.primaryBlue
        : [colors.common.transparent, colors.common.transparent];

    const floatingButtonStyle = useAnimatedStyle(() => {
      return {
        display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
        opacity: floatingButtonOpacity.value,
      };
    });
    const actionModalStyle = useAnimatedStyle(() => {
      return {
        display: actionModalOpacity.value === 0 ? 'none' : 'flex',
        opacity: actionModalOpacity.value,
      };
    }, []);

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
        };
      },
      [navigateToPricing, superVibeMatch]
    );

    return (
      <Reanimated.View style={styles.wrapper}>
        <LinearGradient colors={gradientColors}>
          <ScrollView
            ref={scrollRef}
            removeClippedSubviews
            bounces={false}
            scrollEventThrottle={8}
            showsVerticalScrollIndicator={false}
            onScroll={updateScrollPercent}
            onScrollBeginDrag={hideActionModal}
            onTouchStart={hideActionModal}
          >
            <CardContent
              data={data}
              openUgcSheet={openUgcSheet}
              openVerifiedSheet={openVerifiedSheet}
              profileNudgePrompted={profileNudgePrompted}
              schmoozeMatch={() => schmoozeMatch(false)}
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
          <Show
            when={variant == 'blue'}
            fallback={
              <Fab
                floatingButtonOpacity={floatingButtonOpacity}
                onModalPress={showActionModal}
              />
            }
          >
            <Reanimated.View
              style={[styles.floatingButton, floatingButtonStyle]}
            >
              <FloatingButton
                icon={
                  <FastImage
                    source={require('@images/common/SchmoozeNew.webp')}
                    style={styles.floatingButtonIcon}
                  />
                }
                onPress={() => schmoozeMatch(true)}
              />
            </Reanimated.View>
          </Show>
          <Reanimated.View style={actionModalStyle}>
            <ActionModal
              opacity={actionModalOpacity}
              onClose={onCloseActionModal}
              onSchmoozePress={() => schmoozeMatch(true)}
              onSnoozePress={() => snoozeMatch(true)}
              onSupervibePress={() => superVibeMatch(true)}
            />
          </Reanimated.View>
          <Modal
            transparent
            animationType="fade"
            visible={isInvoiceModalVisible}
          >
            <PaymentInvoiceModal
              title={invoiceTitle}
              type={type}
              onClose={() => setIsInvoiceModalVisible(false)}
            />
          </Modal>
        </LinearGradient>
      </Reanimated.View>
    );
  }
);

export default PendingMatchCard;
