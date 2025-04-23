import { Animated, Pressable, TextInput, View } from 'react-native';
import {
  ComplimentItemData,
  LocalComplimentData,
  useLocalComplimentData,
} from '@hooks';
import { QueryKeyGenerator, debounce } from '@utils';
import { Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import FastImage from 'react-native-fast-image';
import { Props } from './types';
import { SectionType } from '../../types';
import TextArea from '../TextArea';
import styles from './styles';
import { useQueryClient } from '@providers';

const COMPLIMENT_MAX_LENGTH = 180;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const textMap = {
  POV_MEMES: 'compatibility memes',
  PHOTO_DUMP: 'photo dump',
  PROMPTS: 'prompt',
  WATCHLIST: 'bingelist',
  ARTISTS: 'playlist',
  UGC_MEMES: 'memes',
  PERSONALITY_INSIGHT: 'personality insight',
};

const Compliment = ({ onPressSend }: Props) => {
  const { data: localComplimentData } = useLocalComplimentData();
  const queryClient = useQueryClient();

  const initialText = useMemo(() => {
    if (!localComplimentData) return '';
    const text = localComplimentData.currentCompliment.complimentDraft;
    return text;
  }, [localComplimentData]);

  const [complimentText, setComplimentText] = useState(initialText);
  const inputRef = useRef<TextInput>(null);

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
    setComplimentText(initialText);
  }, [initialText]);

  return (
    <View style={styles.wrapper}>
      <AnimatedPressable style={styles.innerWrapper}>
        <FastImage
          source={require('@images/common/GreenFlash.webp')}
          style={[styles.image, { width: dimensions[3.5] }]}
        />
        <StyledText style={styles.text} variant="b2-m">
          {`${localComplimentData?.meta.firstName ?? ''}'s ${
            textMap[localComplimentData?.currentCompliment.id ?? 'PHOTO_DUMP']
          }`}
        </StyledText>
        <Show when={complimentText.length >= COMPLIMENT_MAX_LENGTH - 50}>
          <StyledText>
            {COMPLIMENT_MAX_LENGTH - complimentText.length}
          </StyledText>
        </Show>
      </AnimatedPressable>
      <View style={{ flexDirection: 'row' }}>
        <TextArea
          ref={inputRef}
          autoFocus
          blurOnSubmit={false}
          isTextEmpty={complimentText.length === 0}
          maxLength={COMPLIMENT_MAX_LENGTH}
          placeholder={`Say something nice :)`}
          placeholderTextColor={colors.typography.tDisabled}
          value={complimentText}
          onChangeText={onChangeText}
          onPress={() => {
            onPressSend(
              localComplimentData?.currentCompliment.complimentDraft ?? ''
            );
          }}
        />
      </View>
    </View>
  );
};

export default Compliment;
