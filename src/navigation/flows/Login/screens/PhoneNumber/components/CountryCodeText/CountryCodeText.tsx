import { View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';
import { useWelcomeApiQuery } from '@hooks';

const CountryCodeText = () => {
  const { data } = useWelcomeApiQuery({});
  return (
    <View style={styles.wrapper}>
      <StyledText variant="b1">{data?.countryCode ?? '+91'}</StyledText>
    </View>
  );
};

export default CountryCodeText;
