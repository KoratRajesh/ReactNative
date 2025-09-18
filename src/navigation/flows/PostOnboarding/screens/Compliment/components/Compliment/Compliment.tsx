import {
  ComplimentItemData,
  LocalComplimentData,
  useGetAIComplimentQuery,
  useLocalComplimentData,
  usePopulateChatInputQuery,
} from '@hooks';
import { QueryKeyGenerator } from '@utils';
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
import { SectionType } from '@api/v1';

const COMPLIMENT_MAX_LENGTH = 180;
const ITEM_WIDTH = Dimensions.get('screen').width - 40;

export const textMap = {
  POV_MEMES: 'compatibility memes',
  PHOTO_DUMP: 'photo dump',
  PROMPTS: 'prompt',
  WATCHLIST: 'bingelist',
  ARTISTS: 'playlist',
  UGC_MEMES: 'memes',
  USER_MEME_INSIGHTS: 'personality',
};

const Compliment = ({
  onPressSend,
  showAICompliment,
  section,
  fromAICompliment,
  matchUserId,
}: Props) => {
  console.log('==> ', showAICompliment, section);

  const { data: localComplimentData } = useLocalComplimentData();
  const queryClient = useQueryClient();
  const { data: inputText } = usePopulateChatInputQuery();
  const initialText = useMemo(() => {
    if (!localComplimentData) return '';
    const text = localComplimentData.currentCompliment.complimentDraft;
    return text;
  }, [localComplimentData]);

  const [complimentText, setComplimentText] = useState(initialText);
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const { data, isFetching } = useGetAIComplimentQuery({
    otherUserId: matchUserId,
    enabled: fromAICompliment,
  });

  const flatListRef = useRef<FlatList>(null);
  const [complimentList, setComplimentList] = useState<AiComplimentObject[]>([
    { message: '', section: 'PHOTO_DUMP' },
  ]);
  const sharedActiveIndex = useSharedValue(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [retryCount, setRetryCount] = useState(0);
  const [showAiData, setShowAiData] = useState(fromAICompliment);

  const dataSet = useRef(false);

  useEffect(() => {
    if (dataSet.current || !showAiData) return;
    const complimentsData = data?.compliments;
    if (complimentsData && complimentsData.length > 0) {
      setComplimentList(complimentsData.slice(0, retryCount + 1) ?? []);
      dataSet.current = true;
    }
  }, [data, retryCount, showAiData]);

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

  // const debouncedSetCompliment = debounce(
  //   'compliment-setter',
  //   complimentTextSetter,
  //   500
  // );
  // const onChangeText = (text: string) => {
  //   setComplimentText(text);
  //   debouncedSetCompliment(text);
  // };

  useEffect(() => {
    setComplimentText(initialText);
  }, [initialText]);

  useEffect(() => {
    if (inputText) {
      setComplimentText(inputText.text);
      complimentTextSetter(inputText.text);
      queryClient.setQueryData(QueryKeyGenerator.PopulateChatInput(), () => {
        return null;
      });
    }
  }, [complimentTextSetter, inputText, queryClient]);

  const onTapMakeItBetter = () => {
    setShowAiData(true);
  };

  const onRetry = () => {
    if (isFetching) return;
    const count = retryCount + 1;
    setRetryCount((prev) => prev + 1);
    const complimentsData = data?.compliments;
    if (complimentsData && complimentsData.length > count) {
      const totalData = count + 1;
      // setComplimentList(complimentsData.slice(0, totalData));
      setComplimentList((prevList) => {
        return complimentsData.slice(0, totalData).map((item) => {
          const existing = prevList.find(
            (prevItem) => prevItem.section === item.section
          );
          return existing ? { ...item, message: existing.message } : item;
        });
      });

      setTimeout(() => {
        const indexCount = count;
        flatListRef.current?.scrollToIndex({
          index: indexCount,
          animated: true,
        });
      }, 500);
    }
  };

  useEffect(() => {
    const inputToFocus = inputRefs.current[currentIndex];
    if (inputToFocus) {
      const id = setTimeout(() => inputToFocus.focus(), 150);
      return () => clearTimeout(id);
    }
  }, [currentIndex]);

  const handleEditMessage = (index: number, newMessage: string) => {
    setComplimentList((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, message: newMessage } : item
      )
    );
  };

  const isTextEmpty = complimentText.length !== 0;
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

  const messageLength =
    complimentList.length > 0 ? complimentList[currentIndex].message.length : 0;
  const showLimitText = messageLength >= COMPLIMENT_MAX_LENGTH - 50;

  return (
    <View style={styles.wrapper}>
      <FlatList
        ref={flatListRef}
        horizontal
        pagingEnabled
        data={complimentList}
        keyExtractor={(_, index) => index.toString()}
        renderItem={renderItem}
        showsHorizontalScrollIndicator={false}
        // style={{ height: maxHeight }}
        onMomentumScrollEnd={({ nativeEvent }) => {
          const index = Math.round(nativeEvent.contentOffset.x / ITEM_WIDTH);
          sharedActiveIndex.value = index;
          setCurrentIndex(index);
        }}
      />
      {showLimitText ? (
        <StyledText style={styles.remainingCount} variant="b2-m">
          {COMPLIMENT_MAX_LENGTH - messageLength}
        </StyledText>
      ) : null}
      <Show when={complimentList.length > 1}>
        <Bullets
          activeIndex={sharedActiveIndex}
          color={colors.typography.blueDisabled_2}
          count={complimentList.length}
          disabledColor={colors.divider.dividerBlueDiv}
        />
      </Show>
      <View style={styles.buttonsWrap}>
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
          <PrimaryButton
            borderWidth={0}
            icon={<ReloadIcon size={12} />}
            label="Retry"
            size="sm"
            onPress={onRetry}
          />
        </Show>
        <Show when={retryCount < 2 && !isFetching}>
          <View style={styles.divider} />
        </Show>
        <Pressable
          disabled={isTextEmpty}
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
