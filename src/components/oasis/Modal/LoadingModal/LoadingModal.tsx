import AnimatedLottieView from 'lottie-react-native';

import { View } from 'react-native';

import StyledText from '../../StyledText';
import Show from '../../Show';

import styles from './styles';
import { Props } from './types';
import React from 'react';

const LoadingModal = ({ text }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View>
        <AnimatedLottieView
          autoPlay
          loop
          cacheComposition={false}
          source={require('@lottie/common/loader.json')}
          style={styles.lottie}
        />
        <Show when={!!text}>
          <StyledText style={styles.text}>{text}</StyledText>
        </Show>
      </View>
    </View>
  );
};

export default React.memo(LoadingModal);
