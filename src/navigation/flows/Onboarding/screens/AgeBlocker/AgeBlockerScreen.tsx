import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, OutlinedText, ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';
import { useAppAssets, useUserDetailsQuery } from '@hooks';
import styles from './styles';
import { Props } from './types';
import { useEffect } from 'react';

const AgeBlocker = ({ navigation }: Props) => {
  const { data: firstName = '' } = useUserDetailsQuery({
    select: (data) => data.firstName,
  });
  const onPressContinue = () => {
    navigation.navigate('NotificationPermission');
  };
  const { data: ageBlocker } = useAppAssets({
    select: (data) => data.gifs['age-blocker'],
  });

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={styles.titleWrapper}>
          <OutlinedText style={styles.text} variant="h1-pro">
            Welcome {firstName}
          </OutlinedText>
          <StyledText style={styles.text} variant="b-ultra">
            Schmooze with safety
          </StyledText>
        </View>
        <View style={styles.cardWrapper}>
          <FastImage
            style={styles.gif}
            source={{
              uri: ageBlocker,
            }}
          />
          <View style={{ gap: 12 }}>
            <StyledText>Schmooze has funny memes & funnier users</StyledText>
            <StyledText>
              We want you to be part of the craze, be safe,{' '}
              <StyledText style={{ color: colors.primary.yaleBlue }}>
                and find your new BFF on Schmooze
              </StyledText>
              . You will only be matched with other teens.
            </StyledText>
            <StyledText>We hope you have the best time on Schmooze</StyledText>
          </View>
          <BaseButton label="Continue" onPress={onPressContinue} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AgeBlocker;
