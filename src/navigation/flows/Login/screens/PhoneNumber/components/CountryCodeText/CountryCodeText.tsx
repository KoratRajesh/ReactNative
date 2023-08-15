import { Pressable, View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';

import { useToast } from '@providers';
import { useWelcomeApiQuery } from '@hooks';

const CountryCodeText = () => {
  const { data: countryCode = '+91' } = useWelcomeApiQuery({});

  const showToast = useToast();
  const codePressHandler = () => {
    showToast({
      label: 'We are available in India and US only',
      type: 'warning',
    });
  };

  return (
    <View style={styles.wrapper}>
      <Pressable onPress={codePressHandler}>
        <StyledText variant="b1">{countryCode}</StyledText>
      </Pressable>
    </View>
  );
};

export default CountryCodeText;
