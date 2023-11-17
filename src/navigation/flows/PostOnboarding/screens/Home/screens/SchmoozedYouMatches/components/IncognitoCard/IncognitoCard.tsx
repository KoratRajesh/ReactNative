import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { BaseButton, StyledText } from '@components';

const IncognitoCard = () => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/incognito/incognito.webp')}
        style={styles.image}
      />
      <StyledText style={styles.text}>
        To increase your chances of getting a match, you can turn off incognito
        mode. This will let others Schmooze you first.
      </StyledText>
      <BaseButton label="Turn off Incognito Mode" size="sm" />
    </View>
  );
};

export default IncognitoCard;
