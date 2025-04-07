import { Suspense, useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { Show, StyledText } from '@components';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const HeaderProfileButton = ({
  onPress,
  variant,
  isSelected = false,
}: Props) => {
  const anim = useRef(new Animated.Value(1));
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });
  useEffect(() => {
    // makes the sequence loop
    Animated.loop(
      // runs given animations in a sequence
      Animated.sequence([
        // increase size
        Animated.timing(anim.current, {
          toValue: 6,
          duration: 800,
          useNativeDriver: false,
        }),
        // decrease size
        Animated.timing(anim.current, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  const renderedIcon = (
    <Suspense fallback={<ActivityIndicator />}>
      <Icon isSelected={isSelected} />
    </Suspense>
  );

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      {renderedIcon}
      {percentComplete == 100 ? null : (
        <Animated.View
          style={[
            styles.percentWrapper,
            variant === 'yellow'
              ? styles.yPercentBG
              : isSelected
              ? styles.selectedPercentBg
              : styles.bPercentBG,
          ]}
        >
          <StyledText
            variant="c2-m"
            style={
              variant === 'yellow' ? styles.yPercentText : styles.bPercentText
            }
          >
            {percentComplete}%
          </StyledText>
        </Animated.View>
      )}
    </Pressable>
  );
};

const Icon = ({ isSelected }: { isSelected: boolean }) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  return (
    <Show when={!!userMedia}>
      <>
        <FastImage
          resizeMode="cover"
          source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
          style={styles.image}
        />
        <Show when={isSelected}>
          <View style={styles.outerCircular} />
        </Show>
      </>
    </Show>
  );
};

export default HeaderProfileButton;
