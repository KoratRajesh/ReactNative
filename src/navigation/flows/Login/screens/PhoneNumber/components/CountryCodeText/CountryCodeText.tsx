import { View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';
import { useWelcomeApiQuery } from '@hooks';

const CountryCodeText = () => {
  const { data: countryCode = '+91' } = useWelcomeApiQuery({});
  return (
    <View style={styles.wrapper}>
      <StyledText variant="b1">{countryCode}</StyledText>
    </View>
  );
};

export default CountryCodeText;
