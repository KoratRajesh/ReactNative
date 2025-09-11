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
import { convertBase100ToHex, QueryKeyGenerator } from '@utils';
import Clipboard from '@react-native-clipboard/clipboard';
import { RetryAiComplimentCount } from '@navigation/flows/PostOnboarding/components/profile/PendingMatchCard/types';
import { useQueryClient } from '@providers';
import { OtherUserMedia } from '@api/v3/matches/types';
import { Compliment } from '@types';
import { useUpdateComplimentData } from '../../hooks';
import remoteConfig from '@react-native-firebase/remote-config';

const bgGadient = ['#0C6267', '#04242A'] as const;
const COMPLIMENT_MAX_LENGTH = 180;

const AIHelp = ({ onSend, localMatch }: Props) => {
  const inputRef = useRef<TextInput>(null);
  const flatListRef = useRef<FlatList>(null);
  const matchUserId = localMatch?.otherUserProfile.userId ?? -1;
  const { data, isFetching } = useGetAIComplimentQuery({
    otherUserId: matchUserId,
    enabled: true,
  });
  const [retryCount, setRetryCount] = useState(0);
  const [copiedIndex, setCopiedIndex] = useState(-1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const sharedActiveIndex = useSharedValue(0);

  const [complimentList, setComplimentList] = useState<AiComplimentObject[]>(
    []
  );
  const queryClient = useQueryClient();
  useEffect(() => {
    if (RetryAiComplimentCount.userId === matchUserId) {
      setRetryCount(RetryAiComplimentCount.count);
    } else {
      RetryAiComplimentCount.userId = matchUserId;
      RetryAiComplimentCount.count = 0;
    }
  }, [matchUserId]);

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
          ...(properties ?? {}),
        },
      });
    },
    [matchUserId, userType]
  );

  const onPressCopy = () => {
    setCopiedIndex(currentIndex);
    logEvent(EventEnum.RizzCenter, 'Copy Button', {
      compliment: data?.compliments[currentIndex]?.message?.trim(),
      complimented_field: data?.compliments[currentIndex]?.section ?? '',
      option_index: currentIndex + 1,
    });
    Clipboard.setString(complimentList[currentIndex].message?.trim());
  };

  const onPressRetryCompliment = () => {
    const count = retryCount + 1;
    setRetryCount((prev) => prev + 1);
    const complimentsData = data?.compliments ?? [];
    setComplimentList(complimentsData.slice(0, count) ?? []);
    logEvent(EventEnum.RizzCenter, 'Retry Button', {
      compliment: complimentsData[count]?.message?.trim(),
      complimented_field: complimentsData[count]?.section ?? '',
      retryCount: count,
    });
    RetryAiComplimentCount.count = count;
    setTimeout(() => {
      const indexCount = count;
      flatListRef.current?.scrollToIndex({
        index: indexCount,
        animated: true,
      });
    }, 500);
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
  const setComplimentData = useCallback(
    (currentItem: OtherUserMedia) => {
      if (!currentItem) return;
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
    },
    [updateComplimentData]
  );

  const dataSet = useRef(false);
  useEffect(() => {
    if (dataSet.current) return;
    if (data?.compliments) {
      setComplimentList(data?.compliments.slice(0, retryCount + 1) ?? []);
      dataSet.current = true;
      if (localMatch.otherUserProfile.userMedia.length > 0) {
        setComplimentData(localMatch.otherUserProfile.userMedia[0]);
      }
    }
  }, [
    data,
    localMatch.otherUserProfile.userMedia,
    retryCount,
    setComplimentData,
  ]);

  const onPressSend = () => {
    // localMatch.otherUserProfile.userMedia
    const currentIndexData = complimentList[currentIndex];
    if (localMatch.otherUserProfile.userMedia.length > 0) {
      setComplimentData(localMatch.otherUserProfile.userMedia[0]);
    }
    // if (!localComplimentData) return;
    // const updatedMap = new Map<SectionType, ComplimentItemData>(
    //   localComplimentData.complimentableSections
    // );
    // const currentCompliment = localComplimentData.currentCompliment;
    // const selectedSection =
    //   currentIndexData.section ?? localComplimentData.currentCompliment.id;
    // const updatedCompliment = {
    //   ...currentCompliment,
    //   complimentDraft: currentIndexData.message?.trim(),
    // };
    // if (!currentCompliment) return;
    // updatedMap.set(selectedSection, updatedCompliment);
    // queryClient.setQueryData(
    //   QueryKeyGenerator.LocalComplimentData(),
    //   (prev: LocalComplimentData) => {
    //     return {
    //       ...prev,
    //       complimentableSections: updatedMap,
    //       currentCompliment: updatedCompliment,
    //     };
    //   }
    // );
    setTimeout(() => {
      const data = queryClient.getQueryData(
        QueryKeyGenerator.LocalComplimentData()
      );
      console.log('====> Data ==> ', data);
      onSend(currentIndexData.message?.trim());
    }, 1000);
  };

  // const [keyboardHeight, setKeyboardHeight] = useState(0);
  // useEffect(() => {
  //   const listenerShow = Keyboard.addListener('keyboardDidShow', (event) => {
  //     setKeyboardHeight(event.endCoordinates.height);
  //   });
  //   const listenerHide = Keyboard.addListener('keyboardDidHide', () => {
  //     setKeyboardHeight(0);
  //   });
  //   return () => {
  //     listenerShow.remove();
  //     listenerHide.remove();
  //   };
  // }, []);

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        flexGrow: 1,
        // justifyContent: keyboardHeight > 0 ? 'flex-end' : 'center',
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
                renderItem={renderItem}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={({ nativeEvent }) => {
                  const index = Math.round(
                    nativeEvent.contentOffset.x /
                      (Dimensions.get('screen').width - 40)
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
          {retryCount < 2 && <View style={styles.divider} />}
          {retryCount < 2 && (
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
          )}
          <View style={styles.divider} />
          <PrimaryButton
            borderWidth={0}
            iconPosition="right"
            label="Send"
            size="md"
            icon={
              <SendIcon
                color={colors.background.white}
                fillColor={colors.primary.yaleBlue}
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
