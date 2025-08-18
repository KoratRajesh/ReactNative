import {
  ComplimentItemData,
  LocalComplimentData,
  useLocalComplimentData,
  usePopulateChatInputQuery,
} from '@hooks';
import { QueryKeyGenerator, debounce } from '@utils';
import { Show, StyledText } from '@components';
import { TextInput, View } from 'react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Props } from './types';
import { SectionType } from '../../types';
import TextArea from '../TextArea';
import { colors } from '@foundation';
import styles from './styles';
import { useQueryClient } from '@providers';

const COMPLIMENT_MAX_LENGTH = 180;

export const textMap = {
  POV_MEMES: 'compatibility memes',
  PHOTO_DUMP: 'photo dump',
  PROMPTS: 'prompt',
  WATCHLIST: 'bingelist',
  ARTISTS: 'playlist',
  UGC_MEMES: 'memes',
  USER_MEME_INSIGHTS: 'personality',
};

const Compliment = ({ onPressSend }: Props) => {
  const { data: localComplimentData } = useLocalComplimentData();
  const queryClient = useQueryClient();
  const { data: inputText } = usePopulateChatInputQuery();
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

  useEffect(() => {
    if (inputText) {
      setComplimentText(inputText.text);
      complimentTextSetter(inputText.text);
      queryClient.setQueryData(QueryKeyGenerator.PopulateChatInput(), () => {
        return null;
      });
    }
  }, [complimentTextSetter, inputText, queryClient]);

  return (
    <View style={styles.wrapper}>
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
      <Show when={complimentText.length >= COMPLIMENT_MAX_LENGTH - 50}>
        <StyledText style={styles.remainingCount} variant="b2-m">
          {COMPLIMENT_MAX_LENGTH - complimentText.length}
        </StyledText>
      </Show>
    </View>
  );
};

export default Compliment;
