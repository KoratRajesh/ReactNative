import { View } from 'react-native';

import { BaseButton, OutlinedText, ScreenFrame, StyledText } from '@components';
import { dimensions } from '@foundation';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const AgeBlocker = () => {
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.titleWrapper}>
          <OutlinedText variant="h1-pro">Welcome Chotu</OutlinedText>
          <StyledText variant="b-ultra">Schmooze with safety</StyledText>
        </View>
        <View style={styles.cardWrapper}>
          <FastImage
            source={require('@gif/onboarding-screens/age-blocker.gif')}
            style={{ width: '100%', height: dimensions[45], borderRadius: 12 }}
          />
          <StyledText>
            Schmooze has funny memes & funnier users.{`\n`} We want you to be
            part of the craze, be safe, and find your new BFF on Schmooze. You
            will only be matched with other teens.{'\n'} We hope you have the
            best time on Schmooze.
          </StyledText>
          <BaseButton label="ontinue" onPress={() => console.log('continue')} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AgeBlocker;
