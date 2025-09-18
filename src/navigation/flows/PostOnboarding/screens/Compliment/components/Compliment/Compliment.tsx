import {
  ComplimentItemData,
  LocalComplimentData,
  useGetAIComplimentQuery,
  useLocalComplimentData,
} from '@hooks';
import { debounce, QueryKeyGenerator } from '@utils';
import {
  ActiveComplimentIcon,
  InActiveComplimentIcon,
  PrimaryButton,
  ReloadIcon,
  Show,
  StyledText,
} from '@components';
import { Dimensions, FlatList, Pressable, TextInput, View } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Props } from './types';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { useQueryClient } from '@providers';
import { AiComplimentObject } from '../AIHelp/types';
import { useSharedValue } from 'react-native-reanimated';
import Bullets from '@components/oasis/Carousel/Bullets';
import { AiComplimentForMatchData, SectionType } from '@api/v1';
import AnimatedLottieView from 'lottie-react-native';

const COMPLIMENT_MAX_LENGTH = 180;
const ITEM_WIDTH = Dimensions.get('screen').width - 40;

const textMap: Record<SectionType, string> = {
  POV_MEMES: 'povMemes',
  PHOTO_DUMP: 'photoDump',
  PROMPTS: 'prompts',
  WATCHLIST: 'watchlist',
  ARTISTS: 'artists',
  UGC_MEMES: 'ugcMemes',
  USER_MEME_INSIGHTS: 'userMemeInsights',
};

const Compliment = ({
  onPressSend,
  showAICompliment,
  matchUserId,
  fromAICompliment,
}: Props) => {
  const { data: localComplimentData } = useLocalComplimentData();
  const queryClient = useQueryClient();

  const initialText = useMemo(() => {
    if (!localComplimentData) return '';
    return localComplimentData.currentCompliment.complimentDraft;
  }, [localComplimentData]);

  //normal flow
  const [complimentText, setComplimentText] = useState(initialText);
  const inputRef = useRef<TextInput>(null);

  const inputRefs = useRef<Array<TextInput | null>>([]);
  const flatListRef = useRef<FlatList>(null);
  const [showAiData, setShowAiData] = useState(fromAICompliment);

  //isFetching
  const { data: aiGeneratedData } = useGetAIComplimentQuery({
    otherUserId: matchUserId,
    enabled: showAICompliment && fromAICompliment,
  });
  console.log('===>', aiGeneratedData);
  const [isFetching, setIsFetching] = useState(false);
  const [complimentList, setComplimentList] = useState<AiComplimentObject[]>([
    { message: '', section: 'PHOTO_DUMP' },
  ]);

  const sharedActiveIndex = useSharedValue(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [retryCount, setRetryCount] = useState(0);

  const aiCompliments: AiComplimentForMatchData = useMemo(
    () => ({
      photoDump: {
        7221: [
          '1. You have the best sense of humor!',
          '2. You make everyone laugh.',
          '3. You make everyone laugh.',
        ],
        10401611: [
          '11. Your jokes are legendary!',
          '22. I love your witty replies.',
          '33. Hello',
        ],
        10401612: [
          '111. Your jokes are legendary!',
          '222. I love your witty replies.',
          '333. Hello',
        ],
        10401613: [
          '1111. Your jokes are legendary!',
          '2222. I love your witty replies.',
          '3333. Hello',
        ],
        10401680: [
          '11111. Your jokes are legendary!',
          '22222. I love your witty replies.',
          '33333. Hello',
        ],
      },
      prompts: {
        201: ['You have the best sense of humor!', 'You make everyone laugh.'],
        202: ['Your jokes are legendary!', 'I love your witty replies.'],
      },
      watchlist: {
        7221: [
          'You have the best sense of humor!',
          'You make everyone laugh.',
          'You make everyone laugh.',
        ],
        526: [
          'Your jokes are legendary!',
          'I love your witty replies.',
          'hello',
        ],
      },
      povMemes: {
        401: [
          'You have the best sense of humor!',
          'You make everyone laugh.',
          'You make everyone laugh.',
        ],
        402: [
          'Your jokes are legendary!',
          'I love your witty replies.',
          'hello',
        ],
      },
      artists: {
        501: [
          'You have the best sense of humor!',
          'You make everyone laugh.',
          'You make everyone laugh.',
        ],
        502: [
          'Your jokes are legendary!',
          'I love your witty replies.',
          'I love your witty replies.',
        ],
      },
      ugcMemes: {
        601: [
          'You have the best sense of humor!',
          'You make everyone laugh.',
          'You make everyone laugh.',
        ],
        602: [
          'Your jokes are legendary!',
          'I love your witty replies.',
          'hello',
        ],
      },
      userMemeInsights: {
        701: [
          'You have the best sense of humor!',
          'You make everyone laugh.',
          'You make everyone laugh.',
        ],
        702: [
          'Your jokes are legendary!',
          'I love your witty replies.',
          'hello',
        ],
      },
    }),
    []
  );

  const prevKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!localComplimentData || !showAiData) return;
    const selectedAsset =
      localComplimentData.currentCompliment.complimentData?.complimentedOnAsset;
    // console.log('===>>>> ', selectedAsset);
    if (!selectedAsset) return;
    const itemId = selectedAsset.id;
    const section = localComplimentData.currentCompliment.id;
    const sectionKey = textMap[section];

    const currentKey = `${sectionKey}-${itemId}`;
    let totalItem = retryCount + 1;
    if (prevKeyRef.current !== currentKey) {
      setRetryCount(0);
      totalItem = 1;
      prevKeyRef.current = currentKey;
    }

    const localData = aiCompliments?.[sectionKey]?.[itemId];
    // console.log('===>>>> localData==> ', localData);
    if (localData && localData.length > 0) {
      // console.log('===>>>> reset');
      const newData: AiComplimentObject[] = localData.map((d) => ({
        message: d,
        section,
      }));
      setComplimentList(newData.slice(0, totalItem));
    } else {
      setShowAiData(false);
      //API call
      // setIsFetching(true);
      // queryClient
      //   .fetchQuery({
      //     queryKey: QueryKeyGenerator.AICompliments(section, itemId),
      //     queryFn: () =>
      //       useGetAIComplimentQuery.fetchFn({
      //         otherUserId: matchUserId,
      //         section,
      //         itemId,
      //       }),
      //   })
      //   .then((apiData: string[]) => {
      //     setIsFetching(false);
      //     const newData: AiComplimentObject[] = apiData.map((d) => ({
      //       message: d,
      //       section,
      //     }));
      //     setComplimentList(newData.slice(0, retryCount + 1));
      //   })
      //   .catch(() => setIsFetching(false));
    }
    // POV_MEMES url // thumbnailUrl:
    // PROMPTS url // id : 0,1 & meta: {bio: response,prompt}
    // USER_MEME_INSIGHTS url // id only and text also
    //REST all have id, url
  }, [aiCompliments, localComplimentData, retryCount, showAiData]);

  const complimentTextSetter = useCallback(
    (text: string) => {
      if (!localComplimentData) return;
      const updatedMap = new Map<SectionType, ComplimentItemData>(
        localComplimentData.complimentableSections
      );
      const currentCompliment = localComplimentData.currentCompliment;
      const selectedSection = localComplimentData.currentCompliment.id;
      const updatedCompliment = {
        ...currentCompliment,
        complimentDraft: text,
      };
      if (!currentCompliment) return;
      updatedMap.set(selectedSection, updatedCompliment);
      queryClient.setQueryData(
        QueryKeyGenerator.LocalComplimentData(),
        (prev: LocalComplimentData) => {
          return {
            ...prev,
            complimentableSections: updatedMap,
            currentCompliment: updatedCompliment,
          };
        }
      );
    },
    [localComplimentData, queryClient]
  );

  const debouncedSetCompliment = debounce(
    'compliment-setter',
    complimentTextSetter,
    500
  );
  const onChangeText = (text: string) => {
    setComplimentText(text);
    debouncedSetCompliment(text);
  };

  useEffect(() => {
    if (!showAICompliment) setComplimentText(initialText);
  }, [initialText, showAICompliment]);

  const onTapMakeItBetter = () => {
    setIsFetching(true);
    setTimeout(() => {
      setIsFetching(false);
      setShowAiData(true);
    }, 3000);
  };

  const onRetry = () => {
    if (isFetching) return;
    const count = retryCount + 1;
    setRetryCount((prev) => prev + 1);
    setTimeout(() => {
      flatListRef.current?.scrollToIndex({
        index: count,
        animated: true,
      });
    }, 500);
  };

  useEffect(() => {
    if (!showAICompliment) return;
    const inputToFocus = inputRefs.current[currentIndex];
    if (inputToFocus) {
      const id = setTimeout(() => inputToFocus.focus(), 150);
      return () => clearTimeout(id);
    }
  }, [currentIndex, showAICompliment]);

  const handleEditMessage = (index: number, newMessage: string) => {
    setComplimentList((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, message: newMessage } : item
      )
    );
  };

  const isTextEmpty = complimentText.length === 0;
  const renderItem = ({
    item,
    index,
  }: {
    item: AiComplimentObject;
    index: number;
  }) => {
    return (
      <View style={styles.textInputWrapper}>
        <TextInput
          ref={(ref) => {
            inputRefs.current[index] = ref;
          }}
          multiline
          maxLength={COMPLIMENT_MAX_LENGTH}
          numberOfLines={8}
          placeholder={`Say something nice :)`}
          placeholderTextColor={colors.typography.tDisabled}
          style={[styles.input, { paddingRight: showLimitText ? 34 : 0 }]}
          textAlignVertical="top"
          value={item.message}
          onChangeText={(text) => handleEditMessage(index, text)}
        />
      </View>
    );
  };

  const messageLength = showAICompliment
    ? complimentList.length > 0
      ? complimentList[currentIndex].message.length
      : 0
    : complimentText.length;
  const showLimitText = messageLength >= COMPLIMENT_MAX_LENGTH - 50;

  return (
    <View style={styles.wrapper}>
      <Show
        when={showAICompliment}
        fallback={
          <View style={styles.defaultInputWrap}>
            <TextInput
              ref={inputRef}
              autoFocus
              multiline
              maxLength={COMPLIMENT_MAX_LENGTH}
              numberOfLines={3}
              placeholder={`Say something nice :)`}
              placeholderTextColor={colors.typography.tDisabled}
              textAlignVertical="top"
              value={complimentText}
              style={[
                styles.normalInput,
                { paddingRight: showLimitText ? 34 : 0 },
              ]}
              onChangeText={onChangeText}
            />
          </View>
        }
      >
        <Show
          when={!isFetching}
          fallback={
            <AnimatedLottieView
              autoPlay
              cacheComposition
              loop
              source={require('@lottie/match-recommendation/ai-text-shimmer.json')}
              style={styles.shimmerLottie}
            />
          }
        >
          <FlatList
            ref={flatListRef}
            horizontal
            pagingEnabled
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
        </Show>
      </Show>
      {showLimitText ? (
        <StyledText style={styles.remainingCount} variant="b2-m">
          {COMPLIMENT_MAX_LENGTH - messageLength}
        </StyledText>
      ) : null}
      <Show when={complimentList.length > 1 && showAICompliment}>
        <Bullets
          activeIndex={sharedActiveIndex}
          color={colors.typography.blueDisabled_2}
          count={complimentList.length}
          disabledColor={colors.divider.dividerBlueDiv}
        />
      </Show>
      <View style={styles.buttonsWrap}>
        <Show when={!isFetching && showAICompliment}>
          <Show
            when={showAiData}
            fallback={
              <PrimaryButton
                borderWidth={0}
                icon={<ReloadIcon size={12} />}
                label="Make it better"
                size="sm"
                onPress={onTapMakeItBetter}
              />
            }
          >
            <Show when={retryCount < 2 && !isFetching}>
              <PrimaryButton
                borderWidth={0}
                icon={<ReloadIcon size={12} />}
                label="Retry"
                size="sm"
                onPress={onRetry}
              />
            </Show>
          </Show>
          <Show when={retryCount < 2 && !isFetching}>
            <View style={styles.divider} />
          </Show>
        </Show>
        <Pressable
          disabled={!isFetching && isTextEmpty}
          style={styles.iconView}
          onPress={() => {
            onPressSend(
              localComplimentData?.currentCompliment.complimentDraft ?? ''
            );
          }}
        >
          <Show
            when={!isTextEmpty}
            fallback={
              <InActiveComplimentIcon
                color={colors.primary.blueShadesBlue_8}
                size={dimensions[6]}
              />
            }
          >
            <ActiveComplimentIcon
              color={colors.primary.yaleBlue}
              size={dimensions[6]}
            />
          </Show>
        </Pressable>
      </View>
    </View>
  );
};

export default Compliment;
