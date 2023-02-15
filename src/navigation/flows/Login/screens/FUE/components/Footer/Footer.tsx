import { Linking, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import {
  Button,
  ForwardIcon,
  StyledText,
  TextButton,
  WavyTopContainer,
} from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { Props } from './types';

const TNC_URL: string = Constants.expoConfig?.extra?.termsAndConditionsUrl;

const Footer = ({ onButtonPress }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const style = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const openTermsAndConditions = async () => {
    const canOpenLink = await Linking.canOpenURL(TNC_URL);
    if (canOpenLink) {
      Linking.openURL(TNC_URL);
    }
  };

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
          By clicking you accept our
        </StyledText>
        <View>
          <TextButton
            colorScheme="black"
            icon={<ForwardIcon size={dimensions[3]} />}
            label="Terms & Privacy Policy"
            onPress={openTermsAndConditions}
          />
        </View>
      </View>
    </WavyTopContainer>
  );
};

export default Footer;
