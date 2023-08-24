import { useEffect, useRef, useState } from 'react';
import { Dimensions, Modal, View } from 'react-native';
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
  useFetchInitData,
  useInitDataMutation,
  useScrollPercent,
} from '@hooks';

import styles from './styles';
import { colors } from '@foundation';

import type { Props, ScrollToComponent } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { ActionModal } from './components';
import CountBadge from '@navigation/flows/PostOnboarding/screens/Home/screens/SchmoozedYouMatches/components/CountBadge/CountBadge';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import { MatchSuggestionScreenNavigationProp } from '@navigation/flows/PostOnboarding/screens/MatchSuggestion/types';
import { PaymentInvoiceModal } from '../../monetization';

const PendingMatchCard = ({
  data,
  variant,
  onAction,
  openUgcSheet,
  navigateToRizz,
  openVerifiedSheet,
  count,
  onReportPress,
}: Props) => {
  const [showRive, setShowRive] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isInvoiceModalVisible, setIsInvoiceModalVisible] = useState(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const [type, setType] = useState<
    'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | ''
  >('');
  const [invoiceTitle, setInvoiceTitle] = useState('');

  const { navigate } = useNavigation<MatchSuggestionScreenNavigationProp>();

  const [showRizz, setShowRizz] = useState(false);
  const viewsInFocus = useRef<ScrollToComponent>('photoDump');
  const handleViewChange = (viewKey: ScrollToComponent, isVisible: boolean) => {
    if (isVisible && viewsInFocus.current !== viewKey) {
      viewsInFocus.current = viewKey;
    }
  };

  const onPaymentSuccess = (
    type: 'SUPERLIKE' | 'COMPLIMENT' | 'TWO_X_MEMES' | 'SUBSCRIPTION' | '',
    label: string
  ) => {
    setType(type);
    setInvoiceTitle(label);
  };

  const { mutateAsync } = useInitDataMutation();

  const { data: purchasedItemsDetails } = useFetchAvailableItems();

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });

  const [showBlockingView, setShowBlockingView] = useState(false);
  const onTouchStart = async () => {
    // TODO: remove this if check
    if (config && !config.ufoLaunched) {
      scrollRef.current?.scrollTo({
        animated: true,
        y: ((Dimensions.get('screen').width - 40) * 4) / 3,
      });
      setShowRive(true);
      setShowBlockingView(true);
      await mutateAsync({ ufoLaunched: true });
    }
  };

  const floatingButtonOpacity = useSharedValue(1);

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
    if (floatingButton) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Reaction Floating Action Button',
        properties: {
          otherUserId: data.otherUserProfile.userId,
          button: 'schmooze',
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
          screen:
            variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
        },
      });
    }
    setIsModalVisible(false);
    onAction('schmooze');
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  };

  const snoozeMatch = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Snooze Button',
      properties: { otherUserId: data.otherUserProfile.userId },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    onAction('snooze');
  };

  const superVibeMatch = async (floatingButton: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (floatingButton) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Reaction Floating Action Button',
        properties: {
          otherUserId: data.otherUserProfile.userId,
          button: 'superlike',
          screen:
            variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Superlike Button',
        properties: {
          otherUserId: data.otherUserProfile.userId,
          screen:
            variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
        },
      });
    }
    if (
      purchasedItemsDetails &&
      purchasedItemsDetails?.itemsAvailable.superlike > 0
    ) {
      onAction('superlike');
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } else {
      navigate('Monetization', {
        screen: 'Pricing',
        params: {
          groupType: 'SUPERLIKE',
          isSwipeable: false,
          onSuccess: onPaymentSuccess,
        },
      });
    }
  };

  const onPressRizz = () => {
    if (showRizz) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Tap on expanded rizz button',
        properties: {
          otherUserId: data.otherUserProfile.userId,
          screen:
            variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
        },
      });
    }
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Reaction Floating Action Button',
      properties: {
        otherUserId: data.otherUserProfile.userId,
        button: 'rizz',
        screen: variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
      },
    });
    navigateToRizz(viewsInFocus.current);
  };

  const scrollRef = useRef<ScrollView>(null);

  const gradientColors =
    variant === 'blue'
      ? ['#CDE7F9', '#9FD2F4']
      : [colors.transparent, colors.transparent];

  const onScrollEnd = () => {
    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }
    scrollTimeoutRef.current = setTimeout(() => {
      setShowRizz(true);
    }, 5000);
  };
  const floatingButtonStyle = useAnimatedStyle(() => {
    return {
      display: floatingButtonOpacity.value === 0 ? 'none' : 'flex',
      opacity: floatingButtonOpacity.value,
    };
  });

  useEffect(() => {
    if (!!type && !!invoiceTitle) {
      setIsInvoiceModalVisible(true);
    }
  }, [invoiceTitle, type]);
  useEffect(() => {
    scrollTimeoutRef.current = setTimeout(() => {
      setShowRizz(true);
    }, 5000);

    return () => {
      clearTimeout(scrollTimeoutRef.current as NodeJS.Timeout);
    };
  }, []);
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Match Rec Appeared',
      properties: { otherUserId: data.otherUserProfile.userId },
    });
  }, [data.otherUserProfile.userId]);

  return (
    <Reanimated.View style={styles.wrapper}>
      <LinearGradient colors={gradientColors}>
        <ScrollView
          ref={scrollRef}
          bounces={false}
          scrollEnabled={!showBlockingView}
          scrollEventThrottle={8}
          showsVerticalScrollIndicator={false}
          onMomentumScrollBegin={() => setShowRizz(false)}
          onMomentumScrollEnd={onScrollEnd}
          onScroll={updateScrollPercent}
          onScrollBeginDrag={() => setShowRizz(false)}
          onScrollEndDrag={onScrollEnd}
          onTouchStart={onTouchStart}
        >
          <Show when={variant === 'blue'}>
            <CountBadge count={count ?? 0} />
          </Show>

          <CardContent
            data={data}
            handleChange={handleViewChange}
            openUgcSheet={openUgcSheet}
            openVerifiedSheet={openVerifiedSheet}
            schmoozeMatch={() => schmoozeMatch(false)}
            setShowRive={setShowRive}
            showRive={showRive}
            snoozeMatch={snoozeMatch}
            superVibeMatch={() => superVibeMatch(false)}
            variant={variant}
            povAnimationComplete={() => {
              setShowBlockingView(false);
            }}
            onReportPress={onReportPress}
          />
        </ScrollView>
        <View style={styles.scrollIndicatorWrapper}>
          <ScrollIndicator scrollPercentProgress={scrollPercent} />
        </View>
        <Show
          fallback={
            <Fab
              floatingButtonOpacity={floatingButtonOpacity}
              isModalVisible={isModalVisible}
              navigateToRizz={onPressRizz}
              showRizz={showRizz}
              onModalPress={() => setIsModalVisible(true)}
            />
          }
          when={
            data.matchUserActions
              ? data.matchUserActions.compliments.length > 0
              : false
          }
        >
          <Reanimated.View style={[styles.floatingButton, floatingButtonStyle]}>
            <FloatingButton
              icon={
                <Image
                  source={require('@images/common/SchmoozeNew.webp')}
                  style={styles.floatingButtonIcon}
                />
              }
              onPress={() => schmoozeMatch(true)}
            />
          </Reanimated.View>
        </Show>
        {showBlockingView ? (
          <View
            style={{
              position: 'absolute',
              height: '100%',
              width: '100%',
              backgroundColor: colors.transparent,
            }}
          />
        ) : null}
        <ActionModal
          isModalVisible={isModalVisible}
          navigateToRizz={onPressRizz}
          onSchmoozePress={() => schmoozeMatch(true)}
          onSupervibePress={() => superVibeMatch(true)}
          onClose={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.MatchRecCard,
              eventName: 'Close Reaction Options Button',
              properties: {
                otherUserId: data.otherUserProfile.userId,
                screen:
                  variant == 'blue'
                    ? 'Schmoozed you screen'
                    : 'MatchRec Screen',
              },
            });
            setIsModalVisible(false);
          }}
        />
        <Modal transparent visible={isInvoiceModalVisible}>
          <PaymentInvoiceModal
            title={invoiceTitle}
            type={type}
            onClose={() => setIsInvoiceModalVisible(false)}
          />
        </Modal>
      </LinearGradient>
    </Reanimated.View>
  );
};

export default PendingMatchCard;
