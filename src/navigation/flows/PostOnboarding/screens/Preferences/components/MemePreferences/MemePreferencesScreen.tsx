import { ScrollView, View, Pressable, Modal } from 'react-native';
import { StyledText } from '@components';
import {
  LanguageSeedsSection,
  CategorySeedsSection,
  VibeSeedsSection,
} from './components';

import { useQueryClient } from '@providers';
import { dimensions } from '@foundation';

import styles from './styles';

import type { Props, SeedRef } from './types';
import { useCallback, useEffect, useRef, useState } from 'react';

import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  useFetchInitData,
  useInitDataMutation,
  useMemeSeedsMutation,
  useMemeSeedsQueryV2,
} from '@hooks';
import FastImage from 'react-native-fast-image';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import Constants from 'expo-constants';
import { SeedData } from '@api/v3/tags/types';
import { MemePreferenceIntervention } from '@navigation/flows/PostOnboarding/interventions';

const VIBE_SEED_HEIGHT = dimensions[28];
const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const MemeVibeScreen = ({
  goToMatchPreferences,
  vibeSeed,
  removedSeed,
  vibeSeedsSectionRef,
}: Props) => {
  const [isPreferenceChanged, setIsPreferenceChanged] = useState(false);
  const navigation = useNavigation();

  const { data: seedData } = useMemeSeedsQueryV2({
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
    onSettled: () => setIsPreferenceChanged(true),
  });
  const [memePreferenceModal, setMemePreferenceModal] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!(userAppConfig?.memeVibeModalShown ?? false)) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MemePreferences,
          eventName: 'BS to edit meme vibe for old users',
        });
        setMemePreferenceModal(true);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [userAppConfig?.memeVibeModalShown]);

  const updateModalShown = useCallback(() => {
    setMemePreferenceModal(false);
    if (!(userAppConfig?.memeVibeModalShown ?? false)) {
      initData({ memeVibeModalShown: true });
    }
  }, [initData, userAppConfig?.memeVibeModalShown]);

  const saveSeedQueryData = useCallback(
    (errorCallBack?: () => void) => {
      const selectedVibeSeeds =
        vibeSeedsSectionRef.current?.getSelectedSeeds() ??
        new Map<number, SeedData>();
      const selectedLanguageSeeds =
        languageSeedsSectionRef.current?.getSelectedSeeds() ??
        new Map<number, SeedData>();
      const selectedfilterSeeds =
        categorySeedsSectionRef.current?.getSelectedSeeds() ??
        new Map<number, SeedData>();

      const seedList: SeedData[] = [];
      selectedVibeSeeds.forEach((seed) => {
        seedList.push(seed);
      });
      const languageList: SeedData[] = [];
      selectedLanguageSeeds.forEach((seed) => {
        languageList.push(seed);
      });

      const filterList: SeedData[] = [];
      selectedfilterSeeds.forEach((seed) => {
        filterList.push(seed);
      });

      if (selectedVibeSeeds?.size < MIN_MEME_VIBE_SELECTIONS) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Toast.show({
          type: 'infoIconToast',
          props: {
            text: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics to continue`,
          },
          position: 'bottom',
        });
        if (errorCallBack) errorCallBack();
        return;
      }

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
              whether_edited_subtopics: false,
            },
          });
          seedMutate({
            meme_vibe_seeds: Array.from(selectedVibeSeeds.keys()),
            language_seeds: Array.from(selectedLanguageSeeds.keys()),
            filter_seeds: Array.from(selectedfilterSeeds.keys()),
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

  const switchToMatchPreferences = () => {
    const selectedVibeSeeds =
      vibeSeedsSectionRef.current?.getSelectedSeeds() ??
      new Map<number, SeedData>();
    if (selectedVibeSeeds?.size < MIN_MEME_VIBE_SELECTIONS) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Toast.show({
        type: 'infoIconToast',
        props: {
          text: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics to continue`,
        },
        position: 'bottom',
      });
      return;
    }
    goToMatchPreferences();
  };

  return (
    <View style={{ marginTop: dimensions[4] }}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        <VibeSeedsSection
          ref={vibeSeedsSectionRef}
          setIsPreferenceChanged={setIsPreferenceChanged}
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
        <Pressable
          style={styles.preferenceButtonWrap}
          onPress={switchToMatchPreferences}
        >
          <FastImage
            source={require('@assets/images/common/Forward.webp')}
            style={styles.image}
          />
          <StyledText style={styles.preferenceButtonText} variant="b1-m">
            Match Preferences
          </StyledText>
        </Pressable>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={memePreferenceModal}
        >
          <MemePreferenceIntervention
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
        </Modal>
      </ScrollView>
    </View>
  );
};

export default MemeVibeScreen;
