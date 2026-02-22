import {
  ActiveComplimentIcon,
  BotIcon,
  ForwardIcon,
  InActiveComplimentIcon,
  PrimaryButton,
  ReloadIcon,
  Show,
  StyledText,
} from '@components';
import { AiComplimentMeta, SectionType } from '@api/v1';
import {
  AiComplimentModel,
  EMPTY_AI_DATA,
} from '@hooks/matchData/useGetAIComplimentQuery';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  ComplimentItemData,
  LocalComplimentData,
  useAiComplimentActionMutation,
  useFetchAvailableItems,
  useGetAIComplimentQuery,
  useLocalComplimentData,
} from '@hooks';
import { FlatList, Keyboard, Pressable, TextInput, View } from 'react-native';
import { JSX, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { QueryKeyGenerator, debounce, normalizedWordSimilarity } from '@utils';
import { colors, dimensions } from '@foundation';

import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import remoteConfig from '@react-native-firebase/remote-config';
import styles from './styles';
import { useMatchRecEligibleNudgeTrigger } from '@navigation/flows/PostOnboarding/utils';
import { useQueryClient } from '@providers';
import { useSharedValue } from 'react-native-reanimated';

const COMPLIMENT_MAX_LENGTH = 180;

const Compliment = ({
  onPressSend,
  showAICompliment,
  matchUserId,
  fromAICompliment,
  forPoke = false,
}: Props) => {
  const clubbedKey = QueryKeyGenerator.AIComplimentData(matchUserId);
  const { data: localComplimentData } = useLocalComplimentData();
  const queryClient = useQueryClient();

  const inputRefs = useRef<Array<TextInput | null>>([]);
  const flatListRef = useRef<FlatList>(null);
  const prevKeyRef = useRef<string | null>(null);
  const callInitialAPI = useRef(false);
  const aiSetKeyRef = useRef<string | null>(null);
  const typingKeyRef = useRef<string | null>(null);
  const viewedSuggestionsRef = useRef<Set<string>>(new Set());
  const complimentListRef = useRef<{ suggestion_id: string; text: string }[]>([
    { suggestion_id: '', text: '' },
  ]);

  const [showAiData, setShowAiData] = useState(fromAICompliment);
  const [complimentList, setComplimentList] = useState<
    { suggestion_id: string; text: string }[]
  >([{ suggestion_id: '', text: '' }]);
  const sharedActiveIndex = useSharedValue(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [inputHeights, setInputHeights] = useState<Record<number, number>>({});
  const [useAiButtonTitle, setUseAiButtonTitle] = useState<
    'Use AI' | 'Make it better'
  >('Use AI');
  const { data: availableItems } = useFetchAvailableItems();
  const totalPoke = availableItems?.itemsAvailable?.poke ?? 0;

  const {
    data: aiGeneratedData,
    isFetching,
    refetchWithParams,
  } = useGetAIComplimentQuery({
    otherUserId: matchUserId,
    enabled: showAICompliment && fromAICompliment,
    forPoke: forPoke,
  });
  const { mutate: aiComplimentActionMutation } = useAiComplimentActionMutation({
    onError: (error) => {
      console.log('error', error);
    },
  });

  const handleContentSizeChange = (index: number, height: number) => {
    setInputHeights((prev) => {
      if (prev[index] === height) return prev;
      return { ...prev, [index]: height };
    });
  };

  const callApiForNewData = useCallback(
    (section: SectionType, apiMeta: AiComplimentMeta) => {
      console.log('call refetch api ==>');
      typingKeyRef.current = '';
      const sec = section === 'BIO' ? 'PROMPTS' : section;

      refetchWithParams(sec, apiMeta);
    },
    [refetchWithParams]
  );

  const getComplimentData = useCallback(() => {
    if (!localComplimentData) return;
    const { complimentData, id: section } =
      localComplimentData.currentCompliment;

    const selectedAsset = complimentData?.complimentedOnAsset;
    if (!selectedAsset) return;

    const insight_text = complimentData?.meta?.userMemeInsights?.insightText;
    const watchlistTitle = complimentData?.meta?.watchlist?.name;
    const artistsName = complimentData?.meta?.artists?.name;
    const interestsList = complimentData?.meta?.userInterests?.interests?.map(
      (interest) => interest.displayName
    );
    const { url, meta, id } = selectedAsset;

    callApiForNewData(section, {
      id,
      ...(url && { url }),
      ...(insight_text && { insight_text }),
      ...(watchlistTitle && { title: watchlistTitle }),
      ...(artistsName && { name: artistsName }),
      ...(meta?.prompt && { prompt: meta.prompt }),
      ...(meta?.bio && { response: meta.bio }),
      ...(interestsList && { user_interests: interestsList }),
    });
  }, [callApiForNewData, localComplimentData]);

  const setAiTextInCurrentCompliment = useCallback(
    ({
      aiText,
      option_index,
      item_index,
    }: {
      aiText: string;
      option_index: number;
      item_index: number;
    }) => {
      setTimeout(() => {
        queryClient.setQueryData<LocalComplimentData>(
          QueryKeyGenerator.LocalComplimentData(),
          (prev: LocalComplimentData) => {
            const { currentCompliment, complimentableSections } = prev;
            const updatedCompliment = {
              ...currentCompliment,
              aiCompliment: aiText,
              option_index: option_index,
              item_index: item_index,
            };
            return {
              ...prev,
              currentCompliment:
                currentCompliment.aiCompliment === aiText
                  ? currentCompliment
                  : updatedCompliment,
              complimentableSections: new Map(complimentableSections).set(
                currentCompliment.id,
                updatedCompliment
              ),
            };
          }
        );
      }, 500);
    },
    [queryClient]
  );

  useEffect(() => {
    if (isFetching) return;
    if (!localComplimentData) return;
    const { complimentData, id: section } =
      localComplimentData.currentCompliment;

    const selectedAsset = complimentData?.complimentedOnAsset;
    if (!selectedAsset) return;

    const itemId = selectedAsset.id;
    const currentKey = `${section}-${itemId}`;

    // The API is called with 'PROMPTS' when section is 'BIO' (see callApiForNewData),
    // so the response is stored under 'PROMPTS' — use that key to read back.
    const lookupSection = section === 'BIO' ? 'PROMPTS' : section;
    const itemData = aiGeneratedData?.[lookupSection]?.[itemId];
    const apiData = itemData?.compliments ?? [];
    const updatedList = itemData?.updatedList ?? [];

    if (prevKeyRef.current !== currentKey) {
      setUseAiButtonTitle('Use AI');
      typingKeyRef.current = '';
    }
    if (prevKeyRef.current !== currentKey && apiData.length === 0) {
      prevKeyRef.current = currentKey;
      setRetryCount(0);
      setCurrentIndex(0);
      setComplimentList([{ suggestion_id: '', text: '' }]);
      return;
    }
    prevKeyRef.current = currentKey;
    const indexRetryKey = `${section}-${itemId}-${retryCount}-${currentIndex}`;
    setShowAiData(apiData.length > 0);

    if (
      (apiData.length > 0 || updatedList.length > 0) &&
      typingKeyRef.current !== indexRetryKey
    ) {
      const totalRetry = itemData?.retryCount ?? 0;
      typingKeyRef.current = indexRetryKey;
      setRetryCount(totalRetry);
      const slicedApi = apiData.slice(0, totalRetry + 1);
      const finalList = Array.from({
        length: Math.max(slicedApi.length, updatedList.length),
      }).map((_, i) =>
        updatedList[i] && updatedList[i].text.trim() !== ''
          ? updatedList[i]
          : slicedApi[i] ?? { suggestion_id: '', text: '' }
      );

      const sliced = apiData.slice(0, totalRetry + 1);
      setComplimentList((prev) =>
        JSON.stringify(prev) !== JSON.stringify(finalList)
          ? finalList.length > 0
            ? finalList
            : [{ suggestion_id: '', text: '' }]
          : prev
      );
      const initialHeights: Record<number, number> = {};
      apiData.forEach((_, index) => {
        initialHeights[index] = 56;
      });
      setInputHeights(initialHeights);

      const currentIndexKey = `${section}-${itemId}-${currentIndex}`;
      if (aiSetKeyRef.current !== currentIndexKey) {
        aiSetKeyRef.current = currentIndexKey;
        setAiTextInCurrentCompliment({
          aiText: sliced[currentIndex]?.text ?? '',
          item_index: currentIndex,
          option_index: currentIndex,
        });

        // Track initial view of the suggestion
        const initialViewItem = sliced[currentIndex];
        if (
          initialViewItem?.suggestion_id &&
          !viewedSuggestionsRef.current.has(initialViewItem.suggestion_id)
        ) {
          viewedSuggestionsRef.current.add(initialViewItem.suggestion_id);
          aiComplimentActionMutation({
            action: 'VIEWED_SUGGESTION',
            suggestionId: initialViewItem.suggestion_id,
            otherUserId: matchUserId,
            sent_similarity_score: null,
          });
        }
      }
    }

    if (
      aiGeneratedData === undefined &&
      apiData.length === 0 &&
      fromAICompliment
    ) {
      callInitialAPI.current = true;
      getComplimentData();
    }
  }, [
    aiComplimentActionMutation,
    aiGeneratedData,
    complimentList,
    currentIndex,
    fromAICompliment,
    getComplimentData,
    isFetching,
    localComplimentData,
    matchUserId,
    retryCount,
    setAiTextInCurrentCompliment,
  ]);

  const complimentTextSetter = useCallback(
    (text: string) => {
      if (!localComplimentData) return;
      const updatedMap = new Map<SectionType, ComplimentItemData>(
        localComplimentData.complimentableSections
      );
      const currentCompliment = localComplimentData.currentCompliment;
      if (!currentCompliment) return;
      const selectedSection = currentCompliment.id;
      const updatedCompliment = {
        ...currentCompliment,
        complimentDraft: text,
      };

      updatedMap.set(selectedSection, updatedCompliment);
      queryClient.setQueryData(
        QueryKeyGenerator.LocalComplimentData(),
        (prev: LocalComplimentData) => ({
          ...prev,
          complimentableSections: updatedMap,
          currentCompliment: updatedCompliment,
        })
      );

      const selectedAsset =
        currentCompliment.complimentData?.complimentedOnAsset;
      if (!selectedAsset) return;
      const itemId = selectedAsset.id;

      queryClient.setQueryData<AiComplimentModel>(clubbedKey, (prev) => {
        const safePrev: AiComplimentModel = prev
          ? { ...prev }
          : JSON.parse(JSON.stringify(EMPTY_AI_DATA));

        const sectionData = safePrev[selectedSection]
          ? { ...safePrev[selectedSection] }
          : {};
        const item = sectionData[itemId] ?? {
          compliments: [],
          retryCount: 0,
          updatedList: [],
        };

        const updatedList = Array.from(
          { length: Math.max(item.updatedList?.length ?? 0, currentIndex + 1) },
          (_, i) => item.updatedList?.[i] ?? { suggestion_id: '', text: '' }
        );
        updatedList[currentIndex] = { suggestion_id: '', text: text };

        return {
          ...safePrev,
          [selectedSection]: {
            ...sectionData,
            [itemId]: {
              ...item,
              updatedList,
            },
          },
        };
      });
    },
    [clubbedKey, currentIndex, localComplimentData, queryClient]
  );

  const debouncedSetCompliment = debounce(
    'compliment-setter',
    complimentTextSetter,
    500
  );

  useEffect(() => {
    setTimeout(() => {
      if (complimentList.length > currentIndex) {
        setUseAiButtonTitle(
          complimentList[currentIndex].text.length > 0
            ? 'Make it better'
            : 'Use AI'
        );
      }
    }, 800);
  }, [complimentList, currentIndex]);

  const { skipProfileForType } = useMatchRecEligibleNudgeTrigger();
  const onTapMakeItBetter = () => {
    skipProfileForType('AI_COMPLIMENT', matchUserId);
    if (forPoke) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Poke Use AI',
        properties: {
          otherUserId: matchUserId,
          complimented_field: localComplimentData?.currentCompliment.id,
          compliment: complimentList[currentIndex],
          cta: useAiButtonTitle === 'Use AI' ? 'use_ai' : 'make_it_better',
          item_index: currentIndex + 1,
          poke_balance: totalPoke,
        },
      });
    } else {
      logEvent(EventEnum.RizzCenter, 'Use AI', {
        complimented_field: localComplimentData?.currentCompliment.id,
        compliment: complimentList[currentIndex],
        cta: useAiButtonTitle === 'Use AI' ? 'use_ai' : 'make_it_better',
      });
    }
    if (
      localComplimentData?.currentCompliment.complimentData?.complimentedOnAsset
    ) {
      setShowAiData(true);
      getComplimentData();
    }
  };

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
          eligible_for_ai_compliment: showAICompliment,
          ...(properties ?? {}),
        },
      });
    },
    [matchUserId, showAICompliment, userType]
  );

  const onRetry = () => {
    if (isFetching) return;
    const count = retryCount + 1;
    if (!localComplimentData) return;
    const { complimentData, id: section } =
      localComplimentData.currentCompliment;
    const selectedAsset = complimentData?.complimentedOnAsset;
    if (!selectedAsset) return;
    const apiData =
      aiGeneratedData?.[section]?.[selectedAsset.id]?.compliments ?? [];
    console.log('apiData', apiData);
    if (apiData.length === count) return;

    if (forPoke) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Ask AI- Retry Button',
        properties: {
          otherUserId: matchUserId,
          poke_message:
            complimentList.length > currentIndex
              ? complimentList[currentIndex]
              : '',
          poked_field: section,
          section,
          retries: count,
          item_index: currentIndex + 1,
          poke_balance: totalPoke,
        },
      });
    } else {
      logEvent(EventEnum.RizzCenter, 'Retry Button', {
        compliment:
          complimentList.length > currentIndex
            ? complimentList[currentIndex]
            : '',
        complimented_field: section,
        section,
        retryCount: count,
        item_index: currentIndex + 1,
      });
    }

    setRetryCount((prev) => prev + 1);
    const itemId = selectedAsset.id;
    queryClient.setQueryData<AiComplimentModel>(clubbedKey, (prev) => {
      if (!prev) return prev;
      const sectionData = prev[section];
      if (!sectionData) return prev;
      const item = sectionData[itemId];
      if (!item) return prev;
      return {
        ...prev,
        [section]: {
          ...sectionData,
          [itemId]: {
            ...item,
            retryCount: (item.retryCount ?? 0) + 1,
          },
        },
      };
    });
    setTimeout(() => {
      if (complimentListRef.current.length > count) {
        flatListRef.current?.scrollToIndex({
          index: count,
          animated: true,
        });
      }
    }, 500);
  };

  // Keep ref in sync with complimentList for use in onViewableItemsChanged
  useEffect(() => {
    complimentListRef.current = complimentList;
  }, [complimentList]);

  useEffect(() => {
    if (complimentList.length > 0 && showAICompliment) {
      requestAnimationFrame(() => {
        inputRefs.current[currentIndex]?.focus();
      });
    }
  }, [complimentList, currentIndex, showAICompliment]);

  useEffect(() => {
    if (!showAICompliment || complimentList.length === 0) return;
    const inputToFocus = inputRefs.current[currentIndex];
    if (inputToFocus) {
      const id = setTimeout(() => inputToFocus.focus(), 150);
      return () => clearTimeout(id);
    }
  }, [currentIndex, complimentList.length, showAICompliment]);

  const handleEditMessage = (index: number, newMessage: string) => {
    const previousText = complimentList[index]?.text ?? '';
    const suggestionId = complimentList[index]?.suggestion_id ?? '';

    setComplimentList((prev) =>
      prev.map((item, i) =>
        i === index
          ? { suggestion_id: item.suggestion_id, text: newMessage }
          : item
      )
    );

    // Call mutation when AI-generated compliment is fully cleared
    if (
      previousText.trim().length > 0 &&
      newMessage.trim().length === 0 &&
      suggestionId
    ) {
      // Clear analytics data from storage when text is cleared
      primitiveStorage.delete(MetaInfoStorageKeys.AiComplimentAnalytics);

      aiComplimentActionMutation({
        action: 'CLEARED_TEXT',
        suggestionId: suggestionId,
        otherUserId: matchUserId,
        sent_similarity_score: 0,
      });
    }

    debouncedSetCompliment(newMessage);
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: { suggestion_id: string; text: string };
    index: number;
  }) => {
    const dynamicHeight = inputHeights[index] ?? 44;
    return (
      <View style={styles.textInputWrapper}>
        <TextInput
          ref={(ref) => {
            inputRefs.current[index] = ref;
          }}
          multiline
          maxLength={isFetching ? 0 : COMPLIMENT_MAX_LENGTH}
          numberOfLines={8}
          placeholder={`Say something nice :)`}
          placeholderTextColor={colors.typography.tDisabled}
          textAlignVertical="top"
          value={item.text}
          style={[
            styles.input,
            {
              paddingRight: showLimitText ? 34 : 0,
              minHeight: isFetching ? 46 : dynamicHeight,
              opacity: isFetching ? 0 : 1,
            },
          ]}
          onChangeText={(text) => handleEditMessage(index, text)}
          onContentSizeChange={(e) =>
            handleContentSizeChange(index, e.nativeEvent.contentSize.height)
          }
        />
        <Show when={isFetching}>
          <AnimatedLottieView
            autoPlay
            cacheComposition
            loop
            source={require('@lottie/match-recommendation/ai-text-shimmer.json')}
            style={styles.shimmerLottie}
          />
        </Show>
      </View>
    );
  };

  const { messageLength, showLimitText } = useMemo(() => {
    const length = complimentList[currentIndex]?.text.length ?? 0;
    return {
      messageLength: length,
      showLimitText: length >= COMPLIMENT_MAX_LENGTH - 50,
    };
  }, [complimentList, currentIndex]);

  useEffect(() => {
    if (complimentList.length === 0) {
      setCurrentIndex(0);
      return;
    }
    if (currentIndex >= complimentList.length) {
      setCurrentIndex(complimentList.length - 1);
    }
  }, [complimentList.length, currentIndex]);

  const callSendMessage = () => {
    Keyboard.dismiss();
    const currentText = complimentList[currentIndex]?.text ?? '';
    const suggestionId = complimentList[currentIndex]?.suggestion_id ?? '';

    // Don't send mutation if text is completely empty
    if (currentText.trim().length > 0 && suggestionId && localComplimentData) {
      const { id: section, complimentData } =
        localComplimentData.currentCompliment;
      const selectedAsset = complimentData?.complimentedOnAsset;

      if (selectedAsset) {
        const itemId = selectedAsset.id;
        const originalCompliments =
          aiGeneratedData?.[section]?.[itemId]?.compliments ?? [];
        const originalText = originalCompliments[currentIndex]?.text ?? '';

        // Calculate similarity score and determine action
        const isUnedited = originalText.trim() === currentText.trim();
        const similarityScore = isUnedited
          ? 1
          : normalizedWordSimilarity(originalText, currentText);
        const action = isUnedited ? 'SENT_WITHOUT_EDIT' : 'SENT_WITH_EDIT';

        const analyticsPayload = {
          action,
          suggestionId,
          otherUserId: matchUserId,
          sentSimilarityScore: similarityScore,
        };

        // Save analytics data to storage for reactToMatchMutation
        primitiveStorage.set(
          MetaInfoStorageKeys.AiComplimentAnalytics,
          JSON.stringify(analyticsPayload)
        );
      }
    }

    if (forPoke) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchesTab,
        eventName: 'Ask AI- Send Poke',
        properties: {
          otherUserId: matchUserId,
          compliment:
            complimentList.length > currentIndex
              ? complimentList[currentIndex]
              : '',
          retries: retryCount,
          item_index: currentIndex + 1,
          poke_balance: totalPoke,
        },
      });
    }
    console.log('currentText', currentText);
    onPressSend(currentText);
  };

  const viewabilityConfig = { viewAreaCoveragePercentThreshold: 88 };
  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      const index = viewableItems[0].index ?? 0;
      sharedActiveIndex.value = index;
      if (index !== currentIndex) {
        setCurrentIndex(index);
      }

      // Track viewed suggestions and call mutation for first-time views
      const viewedItem = complimentListRef.current[index];
      if (
        viewedItem?.suggestion_id &&
        !viewedSuggestionsRef.current.has(viewedItem.suggestion_id)
      ) {
        viewedSuggestionsRef.current.add(viewedItem.suggestion_id);

        // Call the mutation with VIEWED_SUGGESTION action
        aiComplimentActionMutation({
          action: 'VIEWED_SUGGESTION',
          suggestionId: viewedItem.suggestion_id,
          otherUserId: matchUserId,
          sent_similarity_score: null,
        });
      }
    }
  }).current;

  const onPressLeftArrow = () => {
    const index = sharedActiveIndex.value - 1;
    if (index >= 0) changeIndex(index);
  };

  const onPressRightArrow = () => {
    const index = sharedActiveIndex.value + 1;
    if (complimentList.length > index) changeIndex(index);
  };

  const changeIndex = (index: number) => {
    setCurrentIndex(index);
    setTimeout(() => {
      if (complimentListRef.current.length > index) {
        flatListRef.current?.scrollToIndex({
          index,
          animated: true,
        });
      }
    }, 100);
  };

  const isEnabled = !isFetching && messageLength > 0;
  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={flatListRef}
        horizontal
        pagingEnabled
        data={complimentList}
        extraData={currentIndex}
        keyExtractor={(_, index) => index.toString()}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        viewabilityConfig={viewabilityConfig}
        onViewableItemsChanged={onViewableItemsChanged}
        onScrollToIndexFailed={(info) => {
          setTimeout(() => {
            if (complimentListRef.current.length > info.index) {
              flatListRef.current?.scrollToIndex({
                index: info.index,
                animated: true,
              });
            }
          }, 500);
        }}
      />
      {showLimitText ? (
        <StyledText style={styles.remainingCount} variant="b2-m">
          {COMPLIMENT_MAX_LENGTH - messageLength}
        </StyledText>
      ) : null}
      <View style={styles.buttonsWrap}>
        <Show when={!isFetching && showAICompliment}>
          <Show
            when={showAiData}
            fallback={
              <Show
                when={forPoke}
                fallback={
                  <PrimaryButton
                    borderWidth={0}
                    icon={<BotIcon size={18} />}
                    label={useAiButtonTitle}
                    size="m2"
                    onPress={onTapMakeItBetter}
                  />
                }
              >
                <OutlineButton
                  icon={<BotIcon color={colors.primary.yaleBlue} size={16} />}
                  title={useAiButtonTitle}
                  onPress={onTapMakeItBetter}
                />
              </Show>
            }
          >
            <View style={styles.pageInfoWrap}>
              <Show
                fallback={<View />}
                when={complimentList.length > 1 && showAICompliment}
              >
                <View style={styles.pageInfoInside}>
                  <Pressable
                    style={styles.leftArrow}
                    onPress={onPressLeftArrow}
                  >
                    <ForwardIcon
                      size={14}
                      color={
                        currentIndex > 0
                          ? colors.primary.yaleBlue
                          : colors.divider.dividerBlueDiv
                      }
                    />
                  </Pressable>
                  <StyledText variant="b2-m">{`${currentIndex + 1}/${
                    complimentList.length
                  }`}</StyledText>
                  <Pressable
                    style={styles.rightArrow}
                    onPress={onPressRightArrow}
                  >
                    <ForwardIcon
                      size={14}
                      color={
                        currentIndex < complimentList.length - 1
                          ? colors.primary.yaleBlue
                          : colors.divider.dividerBlueDiv
                      }
                    />
                  </Pressable>
                </View>
              </Show>
              <Show when={retryCount < 2 && !isFetching}>
                <Show
                  when={forPoke}
                  fallback={
                    <PrimaryButton
                      borderWidth={0}
                      icon={<ReloadIcon size={12} />}
                      label="Retry"
                      size="m2"
                      onPress={onRetry}
                    />
                  }
                >
                  <OutlineButton
                    title={'Retry'}
                    icon={
                      <ReloadIcon color={colors.primary.yaleBlue} size={12} />
                    }
                    onPress={onRetry}
                  />
                </Show>
              </Show>
            </View>
          </Show>
          <Show when={retryCount < 2 && !isFetching}>
            <View style={styles.divider} />
          </Show>
        </Show>
        <Pressable
          disabled={!isEnabled}
          style={styles.iconView}
          onPress={callSendMessage}
        >
          {forPoke ? (
            <PrimaryButton
              borderWidth={0}
              iconPosition="right"
              isDisabled={!isEnabled}
              label="Poke"
              size="m2"
              icon={
                <FastImage
                  style={{ height: 16, aspectRatio: 1 }}
                  source={
                    isEnabled
                      ? require('@images/poke/poke.webp')
                      : require('@images/poke/disbled-poke.webp')
                  }
                />
              }
              onPress={callSendMessage}
            />
          ) : (
            <Show
              when={messageLength > 0}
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
          )}
        </Pressable>
      </View>
    </View>
  );
};

const OutlineButton = ({
  title,
  icon,
  onPress,
}: {
  title: string;
  icon: JSX.Element;
  onPress: () => void;
}) => {
  return (
    <Pressable style={styles.pokeButton} onPress={onPress}>
      {icon}
      <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
        {title}
      </StyledText>
    </Pressable>
  );
};

export default Compliment;
