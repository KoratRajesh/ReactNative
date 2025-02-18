import { ScrollView, View, Pressable } from 'react-native';
import { StyledText } from '@components';
import {
  LanguageSeedsSection,
  // SpecificSeedsSection,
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
import { MemeSeed } from '@types';
import { useMemeSeedsQuery, useUserDetailsMutation } from '@hooks';
import FastImage from 'react-native-fast-image';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

const VIBE_SEED_HEIGHT = dimensions[28];

const MemeVibeScreen = ({
  goToMatchPreferences,
  vibeSeed,
  removedSeed,
  vibeSeedsSectionRef,
}: Props) => {
  const [isPreferenceChanged, setIsPreferenceChanged] = useState(false);
  const navigation = useNavigation();

  const { data: vibeSeeds = [] } = useMemeSeedsQuery({
    select: (data) => data.vibeSeeds,
  });

  const scrollRef = useRef<ScrollView>(null);
  // const specificSeedsSectionRef = useRef<SeedRef>(null);
  const languageSeedsSectionRef = useRef<SeedRef>(null);
  const categorySeedsSectionRef = useRef<SeedRef>(null);

  const queryClient = useQueryClient();

  const { mutate } = useUserDetailsMutation({
    onSettled: () => setIsPreferenceChanged(true),
  });

  const saveSeedQueryData = useCallback(
    (errorCallBack?: () => void) => {
      const selectedVibeSeeds =
        vibeSeedsSectionRef.current?.getSelectedSeeds() as Map<
          number,
          MemeSeed
        >;
      const seedList: MemeSeed[] = [];
      selectedVibeSeeds.forEach((seed) => {
        seedList.push(seed);
      });

      if (selectedVibeSeeds.size < 3) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        Toast.show({
          type: 'infoIconToast',
          props: {
            text: 'Select at least 3 topics to continue',
          },
          position: 'bottom',
        });
        if (errorCallBack) errorCallBack();
        return;
      }

      if (navigation.canGoBack()) {
        if (isPreferenceChanged) {
          if (vibeSeed) {
            const seed = vibeSeeds.filter(
              (item) => item.serverName === vibeSeed
            )[0];

            if (!seed.isFollowed) {
              if (removedSeed) removedSeed();
            }
          }

          mutate({ memeSeedItems: seedList });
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
      navigation,
      isPreferenceChanged,
      queryClient,
      vibeSeeds,
      vibeSeed,
      removedSeed,
      vibeSeedsSectionRef,
      mutate,
    ]
  );

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (vibeSeed) {
      const scrollToIndex = vibeSeeds.findIndex(
        (item) => item.serverName === vibeSeed
      );
      timeout = setTimeout(() => {
        scrollRef.current?.scrollTo({
          y: VIBE_SEED_HEIGHT * scrollToIndex,
          animated: true,
        });
      }, 600);
    }
    return () => {
      clearTimeout(timeout);
    };
  }, [vibeSeed, vibeSeeds]);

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
      vibeSeedsSectionRef.current?.getSelectedSeeds() as Map<number, MemeSeed>;
    if (selectedVibeSeeds.size < 3) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      Toast.show({
        type: 'infoIconToast',
        props: {
          text: 'Select at least 3 topics to continue',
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
        {/* <SpecificSeedsSection
          ref={specificSeedsSectionRef}
          setIsPreferenceChanged={setIsPreferenceChanged}
        /> */}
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
      </ScrollView>
    </View>
  );
};

export default MemeVibeScreen;
