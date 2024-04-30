import { Animated, Pressable, TextInput, View } from 'react-native';
import styles from './styles';

import { Show, StyledText } from '@components';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import TextArea from '../TextArea';
import FastImage from 'react-native-fast-image';
import { debounce } from '@utils';
import { SelectedSectionValueContext } from '../../providers';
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
  const selectedSection: SectionType = useMemo(() => {
    if (!complimentableSections) return 'PHOTO_DUMP';

    complimentableSections.forEach((providerData, providerId) => {
      if (providerData.isSelected) {
        return providerId;
      }
    });
    return 'PHOTO_DUMP';
  }, [complimentableSections]);
  const [complimentText, setComplimentText] = useState('');
  const inputRef = useRef<TextInput>(null);
  const shouldFocusRef = useRef<boolean>(true);

  const focusInput = () => {
    if (shouldFocusRef.current) {
      inputRef.current?.focus();
    }
  };

  const debouncedSetCompliment = debounce(
    'compliment-setter',
    setComplimentText,
    500
  );
  useEffect(() => {
    const timeout = setTimeout(() => {
      focusInput();
    }, 200);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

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
          isTextEmpty={complimentText.length === 0}
          maxLength={COMPLIMENT_MAX_LENGTH}
          placeholder={`Say something nice :)`}
          placeholderTextColor={colors.silverStoneGray}
          onChangeText={debouncedSetCompliment}
          onPress={() => {
            shouldFocusRef.current = false;
            onPressSend(complimentText);
          }}
        />
      </View>
    </View>
  );
};

export default Compliment;
