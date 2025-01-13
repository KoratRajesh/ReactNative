import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import Constants from 'expo-constants';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  Experimental_ImageWithDetailTile as ExperimentalImageWithDetailTile,
  ForwardIcon,
  IconButton,
  Show,
  StyledText,
} from '@components';

import {
  useMemeSeedsQuery,
  useOnboardingStepsCompletion,
  useUserDetailsMutation,
} from '@hooks';

import { dimensions } from '@foundation';
import styles from './styles';

import type { MemeSeed } from '@types';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';
import Toast from 'react-native-toast-message';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import type { UserProfile } from '@types';

const MIN_MEME_VIBE_SELECTIONS: number =
  Constants.expoConfig?.extra?.userMemeVibeMinCount;

const Form = ({ onSubmit, flow, hideLoading }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const bottomMenuStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const queryClient = useQueryClient();
  const { setSuccessStatus, getFailedKeysForScreen, getStoredValuesForKeys } =
    useOnboardingStepsCompletion();
  const keys = getFailedKeysForScreen('memeVibe');
  const storedValues = getStoredValuesForKeys(keys);

  const isDataInitializedRef = useRef(false);
  const { data = [] } = useMemeSeedsQuery({
    select: (data) => data.vibeSeeds,
    onSuccess: (data) => {
      if (!isDataInitializedRef.current) {
        const newSelectedSeedMap = new Map<number, MemeSeed>();
        data.forEach((seed) => {
          if (seed.isFollowed) {
            newSelectedSeedMap.set(seed.id, seed);
          }
        });
        setSelectedSeedsData({ seeds: newSelectedSeedMap });

        isDataInitializedRef.current = true;
      }
    },
  });
  const [selectedSeedsData, setSelectedSeedsData] = useState(() => ({
    seeds: new Map<number, MemeSeed>(),
  }));
  const { seeds: selectedSeeds } = selectedSeedsData;

  const { mutate } = useUserDetailsMutation({
    onSuccess: () => {
      if (!hideLoading && onSubmit) {
        onSubmit();
      }
      if (flow === 'onboarding') {
        console.log('saved success: memeVibe');
        setSuccessStatus('memeVibe');
      }
    },
  });
  const saveMemeSeeds = () => {
    AnalyticsManager.logEvent({
      eventName: 'Meme Vibe L1 Tags',
      eventType: EventEnum.OnboardingMemeVibe,
      properties: {
        tags: Array.from(selectedSeeds.keys()),
      },
    });
    if (selectedSeeds.size < MIN_MEME_VIBE_SELECTIONS) {
      Toast.show({
        text1: `Select at least ${MIN_MEME_VIBE_SELECTIONS} topics`,
        type: 'warningToast',
      });
    } else {
      const parsedSelectedSeeds: Array<MemeSeed> = [];
      selectedSeeds.forEach((seed) => {
        parsedSelectedSeeds.push(seed);
      });
      //store memeSeeds in UserProfile
      queryClient.setQueryData(
        QueryKeyGenerator.SelfUser(),
        (oldData: UserProfile) => {
          return {
            ...oldData,
            memeSeeds: parsedSelectedSeeds,
          };
        }
      );
      const uploadObj = {
        memeSeedItems: parsedSelectedSeeds,
      };
      if (flow === 'onboarding') {
        uploadObj['onboardingStatus'] = 'MEMEVIBE';
        uploadObj['isOnboarding'] = true;
        Object.assign(uploadObj, storedValues);
      }
      mutate(uploadObj);
      if (hideLoading && onSubmit) {
        onSubmit();
      }
    }
  };

  const hasSelectedEnoughSeeds = selectedSeeds.size >= MIN_MEME_VIBE_SELECTIONS;
  const toggleSeed = (item) => {
    setSelectedSeedsData(({ seeds }) => {
      if (seeds.has(item.id)) {
        seeds.delete(item.id);
      } else {
        seeds.set(item.id, item);
      }

      return { seeds };
    });
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.headerWrapper}>
        <ProfileProgressBar progress={9} />
        <View style={styles.header}>
          <StyledText variant="h3">😆 Pick your meme vibe</StyledText>
          <StyledText style={styles.headerDescription} variant="b2-m">
            Select {MIN_MEME_VIBE_SELECTIONS} or more categories
          </StyledText>
        </View>
      </View>

      <View style={styles.contentWrapper}>
        <FlashList
          contentContainerStyle={styles.listWrapper}
          data={data}
          estimatedItemSize={112}
          extraData={selectedSeedsData}
          renderItem={({ item }) => {
            return (
              <Pressable
                style={styles.tileWrapper}
                onPress={() => toggleSeed(item)}
              >
                <ExperimentalImageWithDetailTile
                  description={item.description}
                  imageUrl={item.imageUrl}
                  isNew={item.isNew}
                  isSelected={selectedSeeds.has(item.id)}
                  title={item.name}
                />
              </Pressable>
            );
          }}
        />

        <Show when={hasSelectedEnoughSeeds}>
          <View style={[styles.bottomMenu, bottomMenuStyle]}>
            <View style={styles.bottomMenuLeftPlaceholder} />
            <StyledText>{selectedSeeds.size} Selected</StyledText>
            <View style={{ paddingTop: 4 }}>
              <IconButton
                icon={<ForwardIcon size={20} />}
                size="lg"
                onPress={saveMemeSeeds}
              />
            </View>
          </View>
        </Show>
      </View>
    </View>
  );
};

export default Form;
