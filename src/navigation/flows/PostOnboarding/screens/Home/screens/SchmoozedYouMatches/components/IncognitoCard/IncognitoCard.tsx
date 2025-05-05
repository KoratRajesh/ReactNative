import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { BaseButton, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';

const IncognitoCard = ({ onPressOffIncognito }: Props) => {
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
      <BaseButton
        label="Turn off Incognito Mode"
        size="sm"
        onPress={onPressOffIncognito}
      />
    </View>
  );
};

export default IncognitoCard;
