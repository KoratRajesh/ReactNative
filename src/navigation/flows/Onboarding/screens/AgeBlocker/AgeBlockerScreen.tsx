import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, OutlinedText, ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import styles from './styles';
import { Props } from './types';
const text = (
  <StyledText>
    Schmooze has funny memes & funnier users.{`\n`} We want you to be part of
    the craze, be safe,{' '}
    <StyledText style={{ color: colors.steelBlue }}>
      and find your new BFF on Schmooze
    </StyledText>
    . You will only be matched with other teens.{'\n'} We hope you have the best
    time on Schmooze.
  </StyledText>
);
const AgeBlocker = ({ navigation }: Props) => {
  const { data: firstName = '' } = useUserDetailsQuery({
    select: (data) => data.firstName,
  });
  const onPressContinue = () => {
    navigation.navigate('PhotoUpload', { incognitoStatus: false });
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.titleWrapper}>
          <OutlinedText variant="h1-pro">Welcome {firstName}</OutlinedText>
          <StyledText variant="b-ultra">Schmooze with safety</StyledText>
        </View>
        <View style={styles.cardWrapper}>
          <FastImage
            source={require('@gif/onboarding-screens/age-blocker.gif')}
            style={styles.gif}
          />
          {text}
          <BaseButton label="ontinue" onPress={onPressContinue} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AgeBlocker;
