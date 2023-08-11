import { ActivityIndicator, Pressable, View } from 'react-native';

import { Show, StyledText } from '@components';

import styles from './styles';

import { useToast } from '@providers';
import { useWelcomeApiQuery } from '@hooks';
import { colors } from '@foundation';

const CountryCodeText = () => {
  const { data: countryCode = '', isLoading } = useWelcomeApiQuery({});

  const showToast = useToast();
  const codePressHandler = () => {
    showToast({
      label: 'We are available in India and US only',
      type: 'warning',
    });
  };

  return (
    <View style={styles.wrapper}>
      <Show
        fallback={<ActivityIndicator color={colors.vampireBlack} />}
        when={!isLoading}
      >
        <Pressable onPress={codePressHandler}>
          <StyledText variant="b1">{countryCode}</StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

export default CountryCodeText;
