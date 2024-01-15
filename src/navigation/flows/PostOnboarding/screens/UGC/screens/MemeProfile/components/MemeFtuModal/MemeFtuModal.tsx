import { Pressable, View } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';

import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import type { Props } from './types';

const MemeFtuModal = ({ closeAllModals }: Props) => {
  return (
    <View style={styles.ftuModalWrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={closeAllModals} />
      <View style={styles.ftuInnerWrapper}>
        <View style={styles.ftuLottieWrapper}>
          <AnimatedLottieView
            autoPlay
            loop
            source={require('@lottie/ugc/my-memes.json')}
            style={styles.ftuLottie}
          />
        </View>
        <StyledText style={{ textAlign: 'center' }}>
          Memes uploaded in{' '}
          <StyledText style={{ color: colors.steelBlue }}>
            ‘my profile’
          </StyledText>{' '}
          are visible to your matches
        </StyledText>
        <BaseButton label="Ok, got it" onPress={closeAllModals} />
      </View>
    </View>
  );
};

export default MemeFtuModal;
