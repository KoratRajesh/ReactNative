import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  SettingsIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import {
  useFetchInitData,
  useFetchReferralCard,
  useMemeSeedsQueryV2,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabBar, TabView } from 'react-native-tab-view';
import Toast from 'react-native-toast-message';
import MemePreferencesScreen from './components/MemePreferences/MemePreferencesScreen';
import { SeedRef } from './components/MemePreferences/types';
import SettingsScreen from './components/Settings/SettingsScreen';
import { SettingsRef } from './components/Settings/types';
import styles from './styles';
import { PreferenceTypes, Props } from './types';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const PreferencesScreen = ({ navigation, route }: Props) => {
  const { data: rawCategorySeeds = [] } = useMemeSeedsQueryV2({
    select: (data) => data.data.memeVibeSeeds,
  });
  const categorySeeds = useMemo(() => rawCategorySeeds, [rawCategorySeeds]);
  const selectedTopicsCount = useMemo(() => {
    return (
      categorySeeds?.reduce((count, item) => {
        return (
          count + (item.topics?.filter((seed) => seed.isFollowed).length || 0)
        );
      }, 0) || 0
    );
  }, [categorySeeds]);

  const settingScreenRef = useRef<SettingsRef>(null);
  const vibeSeedsSectionRef = useRef<SeedRef>(null);
  const { data: initialSelectedGenders = [] } = useUserDetailsQuery({
    select: (userData) => userData.matchWithGenders,
    notifyOnChangeProps: ['data'],
  });
  const [matchWithGenders, setMatchWithGenders] = useState<
    ('Male' | 'Female' | 'Non-Binary')[]
  >(initialSelectedGenders);

  const routes = useMemo(
    () => [
      {
        key: PreferenceTypes.MATCH_PREFERENCE,
        title: 'Match',
        params: { scrollToPauseAccount: route.params.scrollToPauseAccount },
      },
      {
        key: PreferenceTypes.MEME_PREFERENCE,
        title: 'Meme',
        params: {
          removedSeed: route.params.removedSeed,
          vibeSeed: route.params.vibeSeed,
          vibeSeedsSectionRef: vibeSeedsSectionRef,
          openPrefModal: route.params.openPrefModal ?? false,
        },
      },
    ],
    [route.params, vibeSeedsSectionRef]
  );

  const [index, setIndex] = useState(() => {
    const initialPreference = route.params.preference;
    const initialIndex = routes.findIndex(
      (route) => route.key === initialPreference
    );
    return initialIndex !== -1 ? initialIndex : 0;
  });

  const [swipeEnabled, setSwipeEnabled] = useState(true);
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  useEffect(() => {
    const screenName =
      routes[index].key === PreferenceTypes.MATCH_PREFERENCE
        ? 'Preferences screen'
        : 'Memevibe screen';
    AnalyticsManager.registerScreen(screenName);
  }, [index, routes]);

  const navigateToPreviousScreen = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Preferences,
      eventName: 'Back Button',
      properties: {
        backFrom:
          routes[index].key === PreferenceTypes.MATCH_PREFERENCE
            ? 'Match preference'
            : 'Meme preference',
      },
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const callOpenEvent = useRef(false);
  const { data: referralCardData } = useFetchReferralCard();
  useEffect(() => {
    if (
      !callOpenEvent.current &&
      routes[index].key === PreferenceTypes.MATCH_PREFERENCE
    ) {
      callOpenEvent.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchPreferences,
        eventName: 'Opened',
        properties: {
          invited_count:
            referralCardData?.progressBarDetails?.invitedCount ?? 0,
          max_count: referralCardData?.progressBarDetails?.maxCount ?? 0,
          referral_ab_exp_variant: referralCardData?.userVariant ?? '',
          referral_reward_eligible: referralCardData?.isEligible ?? false,
        },
      });
    }
  }, [
    index,
    referralCardData?.progressBarDetails?.invitedCount,
    referralCardData?.progressBarDetails?.maxCount,
    referralCardData?.isEligible,
    referralCardData?.userVariant,
    routes,
  ]);

  const showToast = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Toast.show({
      visibilityTime: 3000,
      type: 'infoIconToast',
      props: {
        text: `Select "match gender" to continue`,
      },
      position: 'bottom',
    });
  };

  const navigateToPersonalSettingsScreen = () => {
    let selectedSeeds: number = selectedTopicsCount;
    if (vibeSeedsSectionRef.current?.getSelectedTopics()) {
      selectedSeeds =
        vibeSeedsSectionRef.current?.getSelectedTopics()?.length ?? 0;
    }
    if (selectedSeeds < MIN_MEME_VIBE_SELECTIONS) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Toast.show({
        visibilityTime: 3000,
        type: 'infoIconToast',
        props: {
          text: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics to continue`,
        },
        position: 'bottom',
      });
      return;
    } else if (matchWithGenders?.length === 0) {
      showToast();
      return;
    }
    settingScreenRef.current?.updateData();
    navigation.navigate('PersonalSettings');
  };

  const onPaymentSuccess = () => {
    settingScreenRef.current?.openIncognitoSheet();
  };

  const openPurchaseScreen = () => {
    navigation.navigate('Monetization', {
      screen: 'PremiumTiers',
      params: {
        groupType: 'SUBSCRIPTION_PLUS',
        source: 'Incognito Mode Popup',
        onPaymentSuccess: onPaymentSuccess,
      },
    });
  };

  const onPressMatchLocation = useCallback(() => {
    navigation.navigate('MatchLocation', {
      source: 'Preference',
    });
  }, [navigation]);

  const renderScene = ({ route }) => {
    switch (route.key) {
      case PreferenceTypes.MATCH_PREFERENCE:
        return (
          <SettingsScreen
            ref={settingScreenRef}
            openPurchaseScreen={openPurchaseScreen}
            scrollToPauseAccount={route.params?.scrollToPauseAccount}
            setMatchWithGenders={setMatchWithGenders}
            setSwipeEnabled={setSwipeEnabled}
            onPressMatchLocation={onPressMatchLocation}
          />
        );
      case PreferenceTypes.MEME_PREFERENCE:
        return (
          <MemePreferencesScreen
            openPrefModal={route.params?.openPrefModal ?? false}
            removedSeed={route.params?.removedSeed}
            setSwipeEnabled={setSwipeEnabled}
            vibeSeed={route.params?.vibeSeed}
            vibeSeedsSectionRef={route.params?.vibeSeedsSectionRef}
          />
        );
      default:
        return null;
    }
  };

  const renderLazyPlaceholder = ({ route }) => {
    if (route.key === PreferenceTypes.MATCH_PREFERENCE) {
      return (
        <View style={{ padding: 16, gap: 28 }}>
          <FastImage
            source={require('@assets/images/settings-screen/match-pref-loading.webp')}
            style={{ height: '100%', borderRadius: 16 }}
          />
        </View>
      );
    }

    if (route.key === PreferenceTypes.MEME_PREFERENCE) {
      return (
        <View style={{ padding: 16, gap: 28 }}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/settings-screen/meme-pref-loading.webp')}
            style={{ height: '100%', borderRadius: 16 }}
          />
        </View>
      );
    }
    return null;
  };

  const { data: config } = useFetchInitData();
  const travelPassIntroShown =
    config?.userAppConfig?.travelPassIntroCardShown ?? true;

  const renderLabel = ({ route }) => {
    const shwoRedDot =
      route.key === PreferenceTypes.MATCH_PREFERENCE && !travelPassIntroShown;
    const currentIndex = routes.findIndex((item) => item.key === route.key);
    if (index === currentIndex) {
      return (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Show when={shwoRedDot}>
            <View style={styles.redDot} />
          </Show>
          <StyledText style={styles.selectedLabel} variant="b2-b">
            {route.title}
          </StyledText>
        </View>
      );
    }
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Show when={shwoRedDot}>
          <View style={styles.redDot} />
        </Show>
        <StyledText variant="b2-m">{route.title}</StyledText>
      </View>
    );
  };

  const renderTabBar = (props) => {
    return (
      <Animated.View>
        <TabBar
          {...props}
          indicatorStyle={styles.indicator}
          pressColor={colors.divider.dividerBlueDiv}
          renderLabel={renderLabel}
          style={styles.tab}
          onTabPress={(e) => {
            if (e.route.key === PreferenceTypes.MATCH_PREFERENCE) {
              let selectedSeeds: number = selectedTopicsCount;
              if (vibeSeedsSectionRef.current?.getSelectedTopics()) {
                selectedSeeds =
                  vibeSeedsSectionRef.current?.getSelectedTopics()?.length ?? 0;
              }
              if (selectedSeeds < MIN_MEME_VIBE_SELECTIONS) {
                e.preventDefault();
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                Toast.show({
                  visibilityTime: 3000,
                  type: 'infoIconToast',
                  props: {
                    text: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics to continue`,
                  },
                  position: 'bottom',
                });
              }
            } else {
              if (matchWithGenders?.length === 0) {
                e.preventDefault();
                showToast();
              }
            }
          }}
        />
      </Animated.View>
    );
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerRow}>
          <View style={styles.titleAlign}>
            <TopNavIconButton
              icon={<BackWithShaftIcon size={dimensions[5]} />}
              size="md"
              onPress={navigateToPreviousScreen}
            />
            <OutlinedText variant="h2-pro">Preferences</OutlinedText>
          </View>
          <TopNavIconButton
            icon={<SettingsIcon size={dimensions[5]} />}
            size="md"
            onPress={navigateToPersonalSettingsScreen}
          />
        </View>
        <TabView
          lazy
          navigationState={{ index, routes }}
          renderLazyPlaceholder={renderLazyPlaceholder}
          renderScene={renderScene}
          renderTabBar={renderTabBar}
          swipeEnabled={swipeEnabled}
          onIndexChange={setIndex}
        />
      </View>
    </ScreenFrame>
  );
};

export default PreferencesScreen;
