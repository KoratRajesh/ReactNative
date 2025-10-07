/*import * as Haptics from 'expo-haptics';
import {
  BotIcon,
  CopyIcon,
  PrimaryButton,
  RefreshIcon,
  RightIcon,
  SendIcon,
  Show,
  StyledText,
} from '@components';
import AnimatedLottieView from 'lottie-react-native';
import { colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Dimensions,
  FlatList,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import styles from './styles';
import { useGetAIComplimentQuery } from '@hooks';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { useSharedValue } from 'react-native-reanimated';
import { AiComplimentObject, Props } from './types';
import Bullets from '@components/oasis/Carousel/Bullets';
import { convertBase100ToHex } from '@utils';
import Clipboard from '@react-native-clipboard/clipboard';
import { AiComplimentMatchInfo } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/types';
import { Compliment } from '@types';
import { useUpdateComplimentData } from '../../hooks';
import remoteConfig from '@react-native-firebase/remote-config';
import { SectionType } from '@api/v1';

const bgGadient = ['#0C6267', '#04242A'] as const;
const COMPLIMENT_MAX_LENGTH = 180;
const ITEM_WIDTH = Dimensions.get('screen').width - 40;
const AIHelp = ({ onSend, localMatch }: Props) => {
  const inputRef = useRef<TextInput>(null);
  const flatListRef = useRef<FlatList>(null);
  const matchUserId = localMatch?.otherUserProfile.userId ?? -1;
  const { data, isFetching } = useGetAIComplimentQuery({
    otherUserId: matchUserId,
    enabled: true,
  });
  const [retryCount, setRetryCount] = useState(
    AiComplimentMatchInfo.userId === matchUserId
      ? AiComplimentMatchInfo.count
      : 0
  );
  const [copiedIndex, setCopiedIndex] = useState(-1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const sharedActiveIndex = useSharedValue(0);

  const [complimentList, setComplimentList] = useState<AiComplimentObject[]>(
    []
  );

  const userType = remoteConfig().getString('ai_compliment_variant') || 'A';
  const logEvent = useCallback(
    (
      eventType: EventEnum,
      eventName: string,
      properties?: Record<string, unknown>
    ) => {
      AnalyticsManager.logEvent({
        eventType: eventType,
        eventName: eventName,
        properties: {
          otherUserId: matchUserId,
          screen_ab_exp_variant: userType,
          screen_ab_exp_name: 'ai_compliment_variant',
          screen_ab_platform: 'Firebase',
          eligible_for_ai_compliment: true,
          ...(properties ?? {}),
        },
      });
    },
    [matchUserId, userType]
  );

  const onPressCopy = () => {
    if (isFetching) return;
    setCopiedIndex(currentIndex);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    logEvent(EventEnum.RizzCenter, 'Copy Button', {
      compliment: complimentList[currentIndex]?.message?.trim(),
      complimented_field: complimentList[currentIndex]?.section ?? '',
      option_index: currentIndex + 1,
    });
    AiComplimentMatchInfo.orignalAiMsg =
      data?.compliments[currentIndex].message.trim() ?? '';
    AiComplimentMatchInfo.optionIndex = currentIndex + 1;
    Clipboard.setString(complimentList[currentIndex].message?.trim());
  };

  const handleEditMessage = (index: number, newMessage: string) => {
    setComplimentList((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, message: newMessage } : item
      )
    );
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: AiComplimentObject;
    index: number;
  }) => (
    <View style={styles.inputWrap}>
      <TextInput
        ref={inputRef}
        autoFocus
        multiline
        maxLength={COMPLIMENT_MAX_LENGTH}
        numberOfLines={3}
        placeholder={`Say something nice :)`}
        placeholderTextColor={colors.typography.tDisabled}
        style={styles.input}
        textAlignVertical="top"
        value={item.message}
        onChangeText={(text) => handleEditMessage(index, text)}
      />
    </View>
  );

  const { updateComplimentData } = useUpdateComplimentData();
  const setPromptComplimentData = useCallback(() => {
    if (localMatch.otherUserProfile.bioPromptResponses.length > 0) {
      const currentItem = localMatch.otherUserProfile.bioPromptResponses[0];
      if (!currentItem) return;
      const { prompt, response } = currentItem;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id: 0,
          meta: {
            bio: response,
            prompt,
          },
        },
        section: 'PROMPTS',
        meta: {
          prompts: {
            bio: response,
            prompt,
          },
        },
      };
      updateComplimentData(compliment);
    }
  }, [localMatch.otherUserProfile.bioPromptResponses, updateComplimentData]);

  const setArtistComplimentData = useCallback(() => {
    if (localMatch.otherUserProfile.artists.length > 0) {
      const currentItem = localMatch.otherUserProfile.artists[0];
      const { id, thumbnailUrl, name } = currentItem;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id,
          url: thumbnailUrl,
        },
        section: 'ARTISTS',
        version: 2,
        meta: {
          artists: {
            url: thumbnailUrl,
            id,
            name,
          },
        },
      };
      updateComplimentData(compliment);
    }
  }, [localMatch.otherUserProfile.artists, updateComplimentData]);

  const setBinglistComplimentData = useCallback(() => {
    if (localMatch.otherUserProfile.watchlist.length > 0) {
      const currentItem = localMatch.otherUserProfile.watchlist[0];
      const { id, thumbnailUrl } = currentItem;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id,
          url: thumbnailUrl,
        },
        section: 'WATCHLIST',
        version: 2,
        meta: {
          watchlist: {
            id,
            url: thumbnailUrl,
          },
        },
      };
      updateComplimentData(compliment);
    }
  }, [localMatch.otherUserProfile.watchlist, updateComplimentData]);

  const setPhotoComplimentData = useCallback(() => {
    if (localMatch.otherUserProfile.userMedia.length > 0) {
      const currentItem = localMatch.otherUserProfile.userMedia[0];
      const { photoUrl, userMediaId, thumbnailUrl } = currentItem;
      const compliment: Omit<Compliment, 'message'> = {
        complimentedOnAsset: {
          id: userMediaId ?? 0,
          url: photoUrl ?? '',
        },
        section: 'PHOTO_DUMP',
        version: 2,
        meta: {
          photoDump: {
            id: userMediaId ?? 0,
            url: photoUrl ?? '',
            thumbnailUrl: thumbnailUrl ?? '',
          },
        },
      };
      updateComplimentData(compliment);
    }
  }, [localMatch.otherUserProfile.userMedia, updateComplimentData]);

  const setCurrentIndexBasedData = useCallback(
    (section: SectionType) => {
      console.log('=====>', section);
      if (section === 'PHOTO_DUMP') {
        setPhotoComplimentData();
      } else if (section === 'ARTISTS') {
        setArtistComplimentData();
      } else if (section === 'WATCHLIST') {
        setBinglistComplimentData();
      } else if (section === 'PROMPTS') {
        setPromptComplimentData();
      }
    },
    [
      setArtistComplimentData,
      setBinglistComplimentData,
      setPhotoComplimentData,
      setPromptComplimentData,
    ]
  );

  const onPressRetryCompliment = () => {
    if (isFetching) return;
    const count = retryCount + 1;
    setRetryCount((prev) => prev + 1);
    if (AiComplimentMatchInfo.userId !== matchUserId) {
      AiComplimentMatchInfo.userId = matchUserId;
      AiComplimentMatchInfo.count = 0;
    }
    AiComplimentMatchInfo.count = count;
    const complimentsData = data?.compliments;
    if (complimentsData && complimentsData.length > count) {
      const totalData = count + 1;
      setComplimentList(complimentsData.slice(0, totalData));
      const compData = complimentsData[count];
      logEvent(EventEnum.RizzCenter, 'Retry Button', {
        compliment: compData.message.trim(),
        complimented_field: compData.section,
        retryCount: count,
      });
      setCurrentIndexBasedData(compData.section);
      setTimeout(() => {
        const indexCount = count;
        flatListRef.current?.scrollToIndex({
          index: indexCount,
          animated: true,
        });
      }, 500);
    }
  };

  // PROMPTS - WATCHLIST - ARTISTS - PHOTO_DUMP
  const dataSet = useRef(false);
  useEffect(() => {
    if (dataSet.current) return;
    if (AiComplimentMatchInfo.userId !== matchUserId) {
      AiComplimentMatchInfo.userId = matchUserId;
      AiComplimentMatchInfo.count = 0;
      AiComplimentMatchInfo.orignalAiMsg = '';
      AiComplimentMatchInfo.optionIndex = 0;
      AiComplimentMatchInfo.isEdited = false;
    }
    const complimentsData = data?.compliments;
    if (complimentsData && complimentsData.length > 0) {
      setComplimentList(complimentsData.slice(0, retryCount + 1) ?? []);
      dataSet.current = true;
      setTimeout(() => {
        setCurrentIndexBasedData(complimentsData[0].section);
      }, 600);
    }
  }, [data, matchUserId, retryCount, setCurrentIndexBasedData]);

  const onPressSend = () => {
    const currentIndexData = complimentList[currentIndex];
    AiComplimentMatchInfo.orignalAiMsg =
      data?.compliments[currentIndex].message.trim() ?? '';
    AiComplimentMatchInfo.optionIndex = currentIndex + 1;
    onSend(currentIndexData.message?.trim());
  };

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: 'flex-end',
      }}
    >
      <View style={styles.wrapper}>
        <View style={styles.headerWrap}>
          <LinearGradient colors={bgGadient} style={styles.bgGradient} />
          <View style={styles.headerInfo}>
            <BotIcon
              color={colors.greenShades.gShadesGreen_10}
              size={dimensions[6]}
            />
            <StyledText style={styles.titleAiSchmooze} variant="b2-m">
              Schmooze AI
            </StyledText>
          </View>
          <Show
            when={isFetching}
            fallback={
              <FlatList
                ref={flatListRef}
                horizontal
                pagingEnabled
                contentContainerStyle={{ height: 80 }}
                data={complimentList}
                keyExtractor={(_, index) => index.toString()}
                renderItem={renderItem}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={({ nativeEvent }) => {
                  const index = Math.round(
                    nativeEvent.contentOffset.x / ITEM_WIDTH
                  );
                  sharedActiveIndex.value = index;
                  setCurrentIndex(index);
                }}
              />
            }
          >
            <View style={styles.inputWrap}>
              <AnimatedLottieView
                autoPlay
                cacheComposition
                loop
                source={require('@lottie/match-recommendation/ai-text-shimmer.json')}
                style={styles.shimmerLottie}
              />
            </View>
          </Show>
          <Show when={complimentList.length > 1}>
            <Bullets
              activeIndex={sharedActiveIndex}
              color={colors.monoVariants.chillGrey_5}
              count={complimentList.length}
              disabledColor={colors.common.white + convertBase100ToHex(28)}
            />
          </Show>
        </View>
        <View style={styles.fotterWrap}>
          <Show when={!isFetching}>
            <Pressable style={styles.retryButton} onPress={onPressCopy}>
              <Show
                when={copiedIndex === currentIndex}
                fallback={
                  <View style={styles.retryButton}>
                    <StyledText style={styles.pokeMessageRetryText}>
                      Copy
                    </StyledText>
                    <CopyIcon
                      color={colors.background.tidalGreen}
                      size={dimensions[4]}
                    />
                  </View>
                }
              >
                <StyledText style={styles.pokeMessageRetryText}>
                  Copied
                </StyledText>
                <RightIcon
                  color={colors.background.tidalGreen}
                  size={dimensions[4]}
                />
              </Show>
            </Pressable>
          </Show>
          <Show when={retryCount < 2 && !isFetching}>
            <View style={styles.divider} />
          </Show>
          <Show when={retryCount < 2 && !isFetching}>
            <Pressable
              style={styles.retryButton}
              onPress={onPressRetryCompliment}
            >
              <StyledText style={styles.pokeMessageRetryText}>Retry</StyledText>
              <RefreshIcon
                color={colors.background.tidalGreen}
                size={dimensions[4]}
              />
            </Pressable>
          </Show>
          <Show when={!isFetching}>
            <View style={styles.divider} />
          </Show>
          <PrimaryButton
            borderWidth={0}
            iconPosition="right"
            isDisabled={isFetching}
            label="Send"
            size="md"
            icon={
              <SendIcon
                color={
                  isFetching
                    ? colors.primary.blueShadesBlue_10
                    : colors.background.white
                }
                fillColor={
                  isFetching
                    ? colors.typography.blueDisabled
                    : colors.primary.yaleBlue
                }
              />
            }
            onPress={onPressSend}
          />
        </View>
      </View>
    </ScrollView>
  );
};

export default AIHelp;
*/
