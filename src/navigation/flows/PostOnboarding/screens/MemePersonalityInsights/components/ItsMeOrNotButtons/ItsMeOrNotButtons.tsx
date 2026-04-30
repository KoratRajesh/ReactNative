import { Pressable, View } from 'react-native';
import styles from './styles';
import { LikeIcon, Show, StyledText, UnlikeIcon } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import { useState } from 'react';
import * as Haptics from 'expo-haptics';
import Animated, { LinearTransition } from 'react-native-reanimated';

const ItsMeOrNotButton = ({ onTapNotMe, onTapThatsMe }: Props) => {
  const [isOnTapThatsme, setIsOnTapThatsme] = useState(false);
  const onTapItsMe = () => {
    setIsOnTapThatsme(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      if (onTapThatsMe) onTapThatsMe();
    }, 300);
  };

  return (
    <View style={styles.wrapper}>
      <Show when={!isOnTapThatsme}>
        <>
          <Pressable style={styles.buttonWrapper} onPress={onTapNotMe}>
            <UnlikeIcon strokeColor={colors.semantics.cinnamonRedRed_1} />
            <StyledText style={styles.buttonText} variant="b2">
              Not me
            </StyledText>
          </Pressable>
          <View style={styles.pipe} />
        </>
      </Show>
      <Animated.View
        layout={LinearTransition.duration(200)}
        style={styles.thatsMeWrap}
      >
        <Pressable style={styles.buttonWrapper} onPress={onTapItsMe}>
          <LikeIcon strokeColor={colors.semantics.aquaGreenGreen_1} />
          <StyledText
            variant="b2"
            style={[
              styles.buttonText,
              isOnTapThatsme && { color: colors.background.tidalGreen },
            ]}
          >
            That’s me
          </StyledText>
        </Pressable>
      </Animated.View>
    </View>
  );
};

export default ItsMeOrNotButton;
