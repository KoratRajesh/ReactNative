import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import { Button, LinkText, StyledText, WavyTopContainer } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

const TNC_URL = Constants.expoConfig.extra.termsAndConditionsUrl;

import { Props } from './types';

const Footer = ({ onButtonPress }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const paddingBottom = Math.max(bottom, dimensions[10]);
  const style = { paddingBottom };

  return (
    <WavyTopContainer>
      <View style={[styles.wrapper, style]}>
        <Button
          colorScheme="white"
          label="Get me in"
          variant="secondary"
          onPress={onButtonPress}
        />
        <StyledText style={styles.text} variant="b2">
          By clicking you accept our{'\n'}
          <LinkText style={styles.text} url={TNC_URL} variant="b2">
            Terms and Privacy Policy
          </LinkText>
        </StyledText>
      </View>
    </WavyTopContainer>
  );
};

export { Footer };
