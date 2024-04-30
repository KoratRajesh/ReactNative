import { Animated, Pressable, TextInput, View } from 'react-native';
import styles from './styles';

import { Show, StyledText } from '@components';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import { useCallback, useContext, useMemo, useRef, useState } from 'react';
import TextArea from '../TextArea';
import FastImage from 'react-native-fast-image';
import { debounce } from '@utils';
import {
  SelectedSectionSetterContext,
  SelectedSectionTypes,
  SelectedSectionValueContext,
} from '../../providers';
import { SectionType } from '../../types';

const COMPLIMENT_MAX_LENGTH = 180;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TEXT_LIMIT = 180;
export const textMap = {
  POV_MEMES: 'compatibility memes',
  PHOTO_DUMP: 'photo dump',
  PROMPTS: 'prompt',
  WATCHLIST: 'bingelist',
  ARTISTS: 'playlist',
  UGC_MEMES: 'memes',
};

const Compliment = ({ onPressSend }: Props) => {
  const complimentableSections = useContext(SelectedSectionValueContext);
  const setComplimentableSections = useContext(SelectedSectionSetterContext);

  const [complimentText, setComplimentText] = useState('');

  const selectedSection: SectionType = useMemo(() => {
    let section: SectionType = 'PHOTO_DUMP';
    if (!complimentableSections) {
      section = 'PHOTO_DUMP';
    }

    complimentableSections?.forEach((providerData, providerId) => {
      if (providerData.isSelected) {
        section = providerId;
      }
    });
    setComplimentText(
      complimentableSections?.get(section)?.complimentDraft ?? ''
    );

    return section;
  }, [complimentableSections]);
  const inputRef = useRef<TextInput>(null);

  const complimentTextSetter = useCallback(
    (text: string) => {
      if (!complimentableSections || !setComplimentableSections) return;
      const updatedMap: SelectedSectionTypes.ProviderValue = new Map<
        SectionType,
        SelectedSectionTypes.ProviderData
      >(complimentableSections);
      const currentData = complimentableSections.get(selectedSection);
      if (!currentData) return;
      updatedMap.set(selectedSection, {
        ...currentData,
        complimentDraft: text,
      });
      setComplimentableSections(updatedMap);
    },
    [complimentableSections, selectedSection, setComplimentableSections]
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

  return (
    <View style={styles.wrapper}>
      <AnimatedPressable style={styles.innerWrapper}>
        <FastImage
          source={require('@images/common/GreenFlash.webp')}
          style={[styles.image, { width: dimensions[3.5] }]}
        />
        <StyledText style={styles.text} variant="b1-m">
          {`Manan's ${textMap[selectedSection]}`}
        </StyledText>
        <Show when={complimentText.length >= TEXT_LIMIT - 50}>
          <StyledText>{TEXT_LIMIT - complimentText.length}</StyledText>
        </Show>
      </AnimatedPressable>
      <View style={{ flexDirection: 'row' }}>
        <TextArea
          ref={inputRef}
          autoFocus
          isTextEmpty={complimentText.length === 0}
          maxLength={COMPLIMENT_MAX_LENGTH}
          placeholder={`Say something nice :)`}
          placeholderTextColor={colors.silverStoneGray}
          value={complimentText}
          onChangeText={onChangeText}
          onPress={() => {
            onPressSend(
              complimentableSections?.get(selectedSection)?.complimentDraft ||
                ''
            );
          }}
        />
      </View>
    </View>
  );
};

export default Compliment;
