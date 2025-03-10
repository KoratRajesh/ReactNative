import { useState, useEffect, useRef, useMemo } from 'react';
import { View } from 'react-native';
import { Props, PreferenceTypes } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import {
  TopNavIconButton,
  BackWithShaftIcon,
  OutlinedText,
  SettingsIcon,
  StyledText,
  ScreenFrame,
} from '@components';
import styles from './styles';
import MemePreferencesScreen from './components/MemePreferences/MemePreferencesScreen';
import SettingsScreen from './components/Settings/SettingsScreen';
import { TabView, TabBar } from 'react-native-tab-view';
import Animated from 'react-native-reanimated';
import { AnalyticsManager } from '@managers';
import { SeedRef } from './components/MemePreferences/types';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';
import FastImage from 'react-native-fast-image';
import Constants from 'expo-constants';
import { useMemeSeedsQueryV2 } from '@hooks';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const PreferencesScreen = ({ navigation, route }: Props) => {
  const { data: rawCategorySeeds = [] } = useMemeSeedsQueryV2({
    select: (data) => data.data.memeVibeSeeds,
  });
  const categorySeeds = useMemo(() => rawCategorySeeds, [rawCategorySeeds]);
  const selectedTopicsCount = useMemo(() => {
    return categorySeeds.reduce((count, item) => {
      return count + item.topics.filter((seed) => seed.isFollowed).length;
    }, 0);
  }, [categorySeeds]);

  const vibeSeedsSectionRef = useRef<SeedRef>(null);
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
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToPersonalSettingsScreen = () => {
    let selectedSeeds: number = selectedTopicsCount;
    if (vibeSeedsSectionRef.current?.getSelectedTopics()) {
      selectedSeeds =
        vibeSeedsSectionRef.current?.getSelectedTopics().length ?? 0;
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
    }
    navigation.navigate('PersonalSettings');
  };

  const goToMemePreferences = () => {
    const newIndex = routes.findIndex(
      (route) => route.key === PreferenceTypes.MEME_PREFERENCE
    );
    if (newIndex !== -1) {
      setIndex(newIndex);
    }
  };

  const goToMatchPreferences = () => {
    const newIndex = routes.findIndex(
      (route) => route.key === PreferenceTypes.MATCH_PREFERENCE
    );
    if (newIndex !== -1) {
      setIndex(newIndex);
    }
  };

  const renderScene = ({ route }) => {
    switch (route.key) {
      case PreferenceTypes.MATCH_PREFERENCE:
        return (
          <SettingsScreen
            goToMemePreferences={goToMemePreferences}
            scrollToPauseAccount={route.params?.scrollToPauseAccount}
          />
        );
      case PreferenceTypes.MEME_PREFERENCE:
        return (
          <MemePreferencesScreen
            goToMatchPreferences={goToMatchPreferences}
            openPrefModal={route.params?.openPrefModal ?? false}
            removedSeed={route.params?.removedSeed}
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

  const renderLabel = ({ route }) => {
    const currentIndex = routes.findIndex((item) => item.key === route.key);
    if (index === currentIndex) {
      return (
        <StyledText style={styles.selectedLabel} variant="b2-b">
          {route.title}
        </StyledText>
      );
    }
    return <StyledText variant="b2-m">{route.title}</StyledText>;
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
                  vibeSeedsSectionRef.current?.getSelectedTopics().length ?? 0;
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
          swipeEnabled={false}
          onIndexChange={setIndex}
        />
      </View>
    </ScreenFrame>
  );
};

export default PreferencesScreen;
