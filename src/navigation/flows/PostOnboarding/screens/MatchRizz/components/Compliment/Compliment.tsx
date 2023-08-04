import { Animated, Keyboard, Pressable, View } from 'react-native';
import styles from './styles';
import { Image } from 'expo-image';
import { Show, StyledText } from '@components';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import { useState } from 'react';
import TextArea from '../TextArea';

const COMPLIMENT_MAX_LENGTH = 180;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TEXT_LIMIT = 180;

const Compliment = ({ photo, onFocused, onPressSend }: Props) => {
  const [complimentText, setComplimentText] = useState('');
  return (
    <View style={styles.wrapper}>
      <AnimatedPressable style={styles.innerWrapper}>
        <Image
          cachePolicy={'memory-disk'}
          source={photo}
          style={[styles.image, { width: dimensions[8] }]}
        />
        <StyledText style={styles.text} variant="b1-m">
          Add your compliment
        </StyledText>
        <Show when={complimentText.length >= 130}>
          <StyledText>{TEXT_LIMIT - complimentText.length}</StyledText>
        </Show>
        {/* <IconButton
            icon={
              <Image
                source={require('@images/match-recommendation-screen/thunder.webp')}
                style={styles.thunderIcon}
              />
            }
          /> */}
      </AnimatedPressable>
      <View style={{ flexDirection: 'row' }}>
        <TextArea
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
