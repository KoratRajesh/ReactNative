import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CrossIcon,
  TopNavIconButton,
  ScreenFrame,
  Toast,
  OutlinedText,
} from '@components';
import {
  LanguageSeedsSection,
  SpecificSeedsSection,
  CategorySeedsSection,
  VibeSeedsSection,
} from './components';

import { ToastProvider, useQueryClient } from '@providers';
import { dimensions } from '@foundation';

import styles from './styles';

import type { Props, SeedRef } from './types';
import { useCallback, useEffect, useRef, useState } from 'react';

import { QueryKeyGenerator } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';
import { MemeSeed } from '@types';
import RNToast from 'react-native-toast-message';
import { useMemeSeedsQuery } from '@hooks';

const VIBE_SEED_HEIGHT = dimensions[28];

const MemeVibeScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(dimensions[12], top) };
  const listStyle = { paddingBottom: Math.max(dimensions[20], bottom) };
  const [isPreferenceChanged, setIsPreferenceChanged] = useState(false);

  const { data: vibeSeeds = [] } = useMemeSeedsQuery({
    select: (data) => data.vibeSeeds,
  });

  const scrollRef = useRef<ScrollView>(null);
  const specificSeedsSectionRef = useRef<SeedRef>(null);
  const languageSeedsSectionRef = useRef<SeedRef>(null);
  const categorySeedsSectionRef = useRef<SeedRef>(null);
  const vibeSeedsSectionRef = useRef<SeedRef>(null);

  const queryClient = useQueryClient();

  const saveSeedQueryData = useCallback(
    (errorCallBack?: () => void) => {
      const selectedVibeSeeds =
        vibeSeedsSectionRef.current?.getSelectedSeeds() as Map<
          number,
          MemeSeed
        >;
      if (selectedVibeSeeds.size < 3) {
        RNToast.show({
          text1: 'Please select at least 3 topics',
          type: 'error',
          position: 'bottom',
        });
        if (errorCallBack) errorCallBack();
        return;
      }
      if (navigation.canGoBack()) {
        if (isPreferenceChanged) {
          if (route.params.vibeSeed) {
            const seed = vibeSeeds.filter(
              (vibeSeed) => vibeSeed.serverName === route.params.vibeSeed
            )[0];

            if (!seed.isFollowed) {
              if (route.params.removedSeed) route.params.removedSeed();
            }
          }
          queryClient.setQueryData(QueryKeyGenerator.SwipeableMemes(), null);
          queryClient.invalidateQueries({
            queryKey: QueryKeyGenerator.SwipeableMemes(),
          });
        }
      }
    },
    [isPreferenceChanged, navigation, queryClient, route.params, vibeSeeds]
  );

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeVibe,
        eventName: 'Back Button',
        properties: {
          isPreferenceChanged,
        },
      });
      navigation.goBack();
    }
  };

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (route.params.vibeSeed) {
      const scrollToIndex = vibeSeeds.findIndex(
        (vibeSeed) => vibeSeed.serverName === route.params.vibeSeed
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
  }, [route.params, vibeSeeds]);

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
    <ToastProvider toastComponent={Toast}>
      <ScreenFrame screenName="Memevibe screen">
        <View style={[styles.wrapper, wrapperStyle]}>
          <View style={styles.headerRow}>
            <View style={styles.title}>
              <TopNavIconButton
                icon={<CrossIcon size={dimensions[5]} />}
                size="md"
                onPress={navigateToPreviousScreen}
              />
              <OutlinedText variant="h2-pro">Meme vibe</OutlinedText>
            </View>
          </View>

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={[styles.list, listStyle]}
            showsVerticalScrollIndicator={false}
          >
            <VibeSeedsSection
              ref={vibeSeedsSectionRef}
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
            <SpecificSeedsSection
              ref={specificSeedsSectionRef}
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
            <LanguageSeedsSection
              ref={languageSeedsSectionRef}
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
            <CategorySeedsSection
              ref={categorySeedsSectionRef}
              setIsPreferenceChanged={setIsPreferenceChanged}
            />
          </ScrollView>
        </View>
      </ScreenFrame>
    </ToastProvider>
  );
};

export default MemeVibeScreen;
