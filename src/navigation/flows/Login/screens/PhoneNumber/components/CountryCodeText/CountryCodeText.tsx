import { Pressable, View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';

import { useToast } from '@providers';

const CountryCodeText = () => {
  // const { data: countryCode = '', isLoading } = useWelcomeApiQuery();

  const showToast = useToast();
  const codePressHandler = () => {
    showToast({
      label: 'We are available in India only',
      type: 'warning',
    });
  };

  return (
    <View style={styles.wrapper}>
      <Pressable onPress={codePressHandler}>
        <StyledText variant="b1">+91</StyledText>
      </Pressable>
    </View>
  );
};

export default CountryCodeText;
