import * as Haptics from 'expo-haptics';

import {
  useFetchInitData,
  useInitDataMutation,
  useMemeSeedsMutation,
  useMemeSeedsQueryV2,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, ScrollView, View } from 'react-native';
import {
  CategorySeedsSection,
  LanguageSeedsSection,
  VibeSeedsSection,
} from './components';
import type { Props, SeedRef } from './types';

import { Show } from '@components';
import ModalWrapper from '@components/oasis/ModalWrapper';
import FastImage from '@d11/react-native-fast-image';
import { dimensions } from '@foundation';
import { MemePreferenceIntervention } from '@navigation/flows/PostOnboarding/interventions';
import { useQueryClient } from '@providers';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { QueryKeyGenerator } from '@utils';
import Constants from 'expo-constants';
import Toast from 'react-native-toast-message';
import styles from './styles';

const VIBE_SEED_HEIGHT = dimensions[28];
const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const MemeVibeScreen = ({
  vibeSeed,
  removedSeed,
  vibeSeedsSectionRef,
  openPrefModal,
  setSwipeEnabled,
}: Props) => {
  const [isPreferenceChanged, setIsPreferenceChanged] = useState(false);
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const { data: seedData, isLoading } = useMemeSeedsQueryV2({
    select: (data) => data.data,
  });
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate: initData } = useInitDataMutation();

  const scrollRef = useRef<ScrollView>(null);
  const languageSeedsSectionRef = useRef<SeedRef>(null);
  const categorySeedsSectionRef = useRef<SeedRef>(null);

  const queryClient = useQueryClient();

  const { mutate: seedMutate } = useMemeSeedsMutation({
    onSettled: () => setIsPreferenceChanged(false),
    onSuccess: () => {
      Toast.show({
        visibilityTime: 3000,
        type: 'infoTextToast',
        props: {
          text: `Preference changes are saved`,
        },
        position: 'top',
      });
    },
  });
  const [memePreferenceModal, setMemePreferenceModal] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (
        userAppConfig &&
        (!(userAppConfig?.memeVibeModalShown ?? false) || openPrefModal)
      ) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MemePreferences,
          eventName: 'BS to edit meme vibe for old users',
        });
        setMemePreferenceModal(true);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [openPrefModal, userAppConfig]);

  const updateModalShown = useCallback(() => {
    setMemePreferenceModal(false);

    initData({ memeVibeModalShown: true });
  }, [initData]);

  const saveSeedQueryData = useCallback(
    (errorCallBack?: () => void) => {
      const selectedVibeSeeds =
        vibeSeedsSectionRef.current?.getSelectedTopics() ?? [];
      const selectedAllVibeSeeds =
        vibeSeedsSectionRef.current?.getSelectedSeeds() ?? [];
      const selectedLanguageSeeds =
        languageSeedsSectionRef.current?.getSelectedSeeds() ?? [];
      const selectedfilterSeeds =
        categorySeedsSectionRef.current?.getSelectedSeeds() ?? [];
      if (selectedVibeSeeds.length < MIN_MEME_VIBE_SELECTIONS) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Toast.show({
          visibilityTime: 3000,
          type: 'infoIconToast',
          props: {
            text: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics to continue`,
          },
          position: 'bottom',
        });
        if (errorCallBack) errorCallBack();
        return;
      }

      const editedSubtopics = vibeSeedsSectionRef.current?.isSuptopicChange
        ? vibeSeedsSectionRef.current?.isSuptopicChange()
        : false;
      if (navigation.canGoBack()) {
        if (isPreferenceChanged) {
          if (vibeSeed) {
            const seed = seedData?.filterSeeds.filter(
              (item) => item.tagTitle === vibeSeed
            )[0];
            if (!(seed?.isFollowed ?? false)) {
              if (removedSeed) removedSeed();
            }
          }
          AnalyticsManager.logEvent({
            eventType: EventEnum.MemePreferences,
            eventName: 'Edited meme vibe',
            properties: {
              whether_edited_subtopics: editedSubtopics,
            },
          });
          seedMutate({
            meme_vibe_seeds: selectedAllVibeSeeds,
            language_seeds: selectedLanguageSeeds,
            filter_seeds: selectedfilterSeeds,
          });
          queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
          queryClient.invalidateQueries({
            queryKey: QueryKeyGenerator.SwipeableMemes(),
          });
        }
        AnalyticsManager.logEvent({
          eventType: EventEnum.MemeVibe,
          eventName: 'Back Button',
          properties: {
            isPreferenceChanged,
          },
        });
      }
    },
    [
      vibeSeedsSectionRef,
      navigation,
      isPreferenceChanged,
      vibeSeed,
      seedMutate,
      queryClient,
      seedData?.filterSeeds,
      removedSeed,
    ]
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'background') {
        saveSeedQueryData();
      }
    });
    if (!isFocused) {
      saveSeedQueryData();
    }
    return subscription.remove;
  }, [isFocused, saveSeedQueryData]);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (vibeSeed) {
      const scrollToIndex = seedData?.memeVibeSeeds.findIndex(
        (item) => item.categoryName === vibeSeed //TODO: make sure for this logic
      );
      if (scrollToIndex) {
        timeout = setTimeout(() => {
          scrollRef.current?.scrollTo({
            y: VIBE_SEED_HEIGHT * scrollToIndex,
            animated: true,
          });
        }, 600);
      }
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [seedData?.memeVibeSeeds, vibeSeed]);

  useEffect(() => {
    const removeListener = navigation.addListener('beforeRemove', (event) => {
      if (
        event.data.action.type === 'POP' ||
        event.data.action.type === 'GO_BACK'
      ) {
        saveSeedQueryData(() => event.preventDefault());
      }
    });
    return () => {
      // remove the listener
      removeListener();
    };
  }, [navigation, saveSeedQueryData]);

  return (
    <View style={{ marginTop: dimensions[4] }}>
      <Show
        when={!isLoading}
        fallback={
          <View style={{ padding: 16, gap: 28 }}>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/settings-screen/meme-pref-loading.webp')}
              style={{ height: '100%', borderRadius: 16 }}
            />
          </View>
        }
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          <VibeSeedsSection
            ref={vibeSeedsSectionRef}
            setIsPreferenceChanged={setIsPreferenceChanged}
            setSwipeEnabled={setSwipeEnabled}
          />
          <View style={styles.divider} />
          <CategorySeedsSection
            ref={categorySeedsSectionRef}
            setIsPreferenceChanged={setIsPreferenceChanged}
          />
          <View style={styles.divider} />
          <LanguageSeedsSection
            ref={languageSeedsSectionRef}
            setIsPreferenceChanged={setIsPreferenceChanged}
          />
        </ScrollView>
      </Show>
      <ModalWrapper
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={memePreferenceModal}
      >
        <MemePreferenceIntervention
          forUpdate={openPrefModal}
          onClickSetPreference={() => {
            AnalyticsManager.logEvent({
              eventType: EventEnum.MemePreferences,
              eventName: 'Set meme preferences button on BS for old users',
            });
            updateModalShown();
          }}
          onClose={() => {
            updateModalShown();
          }}
        />
      </ModalWrapper>
    </View>
  );
};

export default MemeVibeScreen;
