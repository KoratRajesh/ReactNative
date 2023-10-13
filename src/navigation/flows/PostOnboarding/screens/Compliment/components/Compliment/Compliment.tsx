import { Animated, Pressable, TextInput, View } from 'react-native';
import styles from './styles';

import { Show, StyledText } from '@components';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import { useContext, useEffect, useRef, useState } from 'react';
import TextArea from '../TextArea';
import FastImage from 'react-native-fast-image';
import { ComplimentContext } from '../../ComplimentScreen';

const COMPLIMENT_MAX_LENGTH = 180;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TEXT_LIMIT = 180;
export const textMap = {
  POV_MEMES: 'compatibility memes',
  PHOTO_DUMP: 'photo dump',
  PROMPTS: 'prompt',
  WATCHLIST: 'bingelist',
  ARTISTS: 'playlist',
};

const Compliment = ({ onPressSend }: Props) => {
  const { name, section } = useContext(ComplimentContext);
  const [complimentText, setComplimentText] = useState('');
  const ref = useRef<TextInput>(null);

  useEffect(() => {
    setTimeout(() => {
      ref.current?.focus();
    }, 200);
  }, []);
  return (
    <View style={styles.wrapper}>
      <AnimatedPressable style={styles.innerWrapper}>
        <FastImage
          source={require('@images/common/GreenFlash.webp')}
          style={[styles.image, { width: dimensions[3.5] }]}
        />
        <StyledText style={styles.text} variant="b1-m">
          {`${name}'s ${textMap[section]}`}
        </StyledText>
        <Show when={complimentText.length >= 130}>
          <StyledText>{TEXT_LIMIT - complimentText.length}</StyledText>
        </Show>
      </AnimatedPressable>
      <View style={{ flexDirection: 'row' }}>
        <TextArea
          ref={ref}
          enablesReturnKeyAutomatically
          scrollEnabled
          isTextEmpty={complimentText.length === 0}
          keyboardType="name-phone-pad"
          maxLength={COMPLIMENT_MAX_LENGTH}
          placeholder={`Say something nice :)`}
          placeholderTextColor={colors.dGray}
          onChangeText={setComplimentText}
          onFocus={() => console.log('focused')}
          onPress={() => {
            onPressSend(complimentText);
          }}
        />
      </View>
    </View>
  );
};

export default Compliment;
