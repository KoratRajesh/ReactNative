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
import { useSharedValue } from 'react-native-reanimated';
import Bullets from '@components/oasis/Carousel/Bullets';
import { AiComplimentMeta, SectionType } from '@api/v1';
import AnimatedLottieView from 'lottie-react-native';

const COMPLIMENT_MAX_LENGTH = 180;
const ITEM_WIDTH = Dimensions.get('screen').width - 40;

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
  const dummyInputRef = useRef<TextInput>(null);

  const inputRefs = useRef<Array<TextInput | null>>([]);
  const flatListRef = useRef<FlatList>(null);
  const [showAiData, setShowAiData] = useState(fromAICompliment);

  const {
    data: aiGeneratedData,
    isFetching,
    refetchWithParams,
  } = useGetAIComplimentQuery({
    otherUserId: matchUserId,
    enabled: showAICompliment && fromAICompliment,
  });
  const [complimentList, setComplimentList] = useState<string[]>([]);
  const sharedActiveIndex = useSharedValue(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [inputHeights, setInputHeights] = useState<Record<number, number>>({});
  const handleContentSizeChange = (index: number, height: number) => {
    setInputHeights((prev) => {
      if (prev[index] === height) return prev;
      return { ...prev, [index]: height };
    });
  };

  const callApiForNewData = useCallback(
    async (section: SectionType, apiMeta: AiComplimentMeta) => {
      await refetchWithParams(section, apiMeta);
    },
    [refetchWithParams]
  );

  const prevKeyRef = useRef<string | null>(null);
  useEffect(() => {
    if (!localComplimentData || !showAiData) return;
    const selectedAsset =
      localComplimentData.currentCompliment.complimentData?.complimentedOnAsset;
    if (!selectedAsset) return;

    const section = localComplimentData.currentCompliment.id;
    const itemId = selectedAsset.id;
    const currentKey = `${section}-${itemId}`;
    console.log('@@@===>>>> currentKey==> ', currentKey);
    const localData = aiGeneratedData?.[section]?.[itemId] ?? [];
    if (prevKeyRef.current !== currentKey) {
      prevKeyRef.current = currentKey;
      setRetryCount(0);
      setComplimentList([]);
      setCurrentIndex(0);
    }

    if (localData.length > 0) {
      const sliced = localData.slice(0, retryCount + 1);
      setComplimentList((prev) => {
        if (JSON.stringify(prev) !== JSON.stringify(sliced)) {
          return sliced;
        }
        return prev;
      });
    }

    if (localData.length === 0 && !isFetching) {
      setShowAiData(false);
      const insight_text =
        localComplimentData.currentCompliment.complimentData?.meta
          ?.userMemeInsights?.insightText;
      const { url, meta, id } = selectedAsset;
      console.log('@@@===>>>> call refetch==>', id);
      callApiForNewData(section, {
        id,
        ...(url !== undefined && { url }),
        ...(insight_text !== undefined && { insight_text }),
        ...(meta?.prompt !== undefined && { prompt: meta.prompt }),
        ...(meta?.bio !== undefined && { response: meta.bio }),
      });
    }
  }, [
    localComplimentData?.currentCompliment.id,
    localComplimentData?.currentCompliment.complimentData?.complimentedOnAsset
      .id,
    retryCount,
    showAiData,
    isFetching,
    callApiForNewData,
    aiGeneratedData,
    localComplimentData,
  ]);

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
    setShowAiData(true);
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
    if (complimentList.length > 0 && showAICompliment) {
      requestAnimationFrame(() => {
        inputRefs.current[currentIndex]?.focus();
      });
    }
  }, [complimentList, currentIndex, showAICompliment]);

  useEffect(() => {
    console.log('====> cccccc');
    if (!showAICompliment) return;
    const inputToFocus = inputRefs.current[currentIndex];
    if (inputToFocus) {
      const id = setTimeout(() => inputToFocus.focus(), 150);
      return () => clearTimeout(id);
    }
  }, [currentIndex, showAICompliment]);

  const handleEditMessage = (index: number, newMessage: string) => {
    setComplimentList((prev) =>
      prev.map((item, i) => (i === index ? newMessage : item))
    );
  };

  const isTextEmpty = complimentText.length === 0;
  const renderItem = ({ item, index }: { item: string; index: number }) => {
    const dynamicHeight = inputHeights[index] ?? undefined;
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
          textAlignVertical="top"
          value={item}
          style={[
            styles.input,
            { paddingRight: showLimitText ? 34 : 0, height: dynamicHeight },
          ]}
          onChangeText={(text) => handleEditMessage(index, text)}
          onContentSizeChange={(e) =>
            handleContentSizeChange(index, e.nativeEvent.contentSize.height)
          }
        />
      </View>
    );
  };

  const messageLength = showAICompliment
    ? complimentList.length > 0
      ? complimentList[currentIndex].length
      : 0
    : complimentText.length;
  const showLimitText = messageLength >= COMPLIMENT_MAX_LENGTH - 50;

  useEffect(() => {
    if (currentIndex >= complimentList.length) {
      setCurrentIndex(0);
    }
  }, [complimentList.length, currentIndex]);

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
            <>
              <TextInput
                ref={dummyInputRef}
                autoFocus
                maxLength={0}
                style={styles.dummyInput}
              />
              <AnimatedLottieView
                autoPlay
                cacheComposition
                loop
                source={require('@lottie/match-recommendation/ai-text-shimmer.json')}
                style={styles.shimmerLottie}
              />
            </>
          }
        >
          <FlatList
            ref={flatListRef}
            horizontal
            pagingEnabled
            data={complimentList}
            extraData={currentIndex}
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
