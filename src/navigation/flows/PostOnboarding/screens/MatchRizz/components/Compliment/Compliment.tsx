import { Animated, Keyboard, Pressable, View } from 'react-native';
import styles from './styles';

import { Show, StyledText } from '@components';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import { useState } from 'react';
import TextArea from '../TextArea';
import FastImage from 'react-native-fast-image';

const COMPLIMENT_MAX_LENGTH = 180;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TEXT_LIMIT = 180;

const Compliment = ({ onFocused, onPressSend }: Props) => {
  const [complimentText, setComplimentText] = useState('');
  return (
    <View style={styles.wrapper}>
      <AnimatedPressable style={styles.innerWrapper}>
        <FastImage
          source={require('@images/common/GreenFlash.webp')}
          style={[styles.image, { width: dimensions[3.5] }]}
        />
        <StyledText style={styles.text} variant="b1-m">
          Add your compliment
        </StyledText>
        <Show when={complimentText.length >= 130}>
          <StyledText>{TEXT_LIMIT - complimentText.length}</StyledText>
        </Show>
      </AnimatedPressable>
      <View style={{ flexDirection: 'row' }}>
        <TextArea
          autoFocus
          blurOnSubmit
          isTextEmpty={complimentText.length === 0}
          maxLength={COMPLIMENT_MAX_LENGTH}
          placeholder={`Say something nice :)`}
          placeholderTextColor={colors.dGray}
          onChangeText={setComplimentText}
          onFocus={(event) => {
            onFocused(event.target);
          }}
          onPress={() => {
            Keyboard.dismiss();
            onPressSend(complimentText);
          }}
        />
      </View>
    </View>
  );
};

export default Compliment;
