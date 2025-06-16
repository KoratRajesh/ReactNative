import { InfoIcon, StyledText } from '@components';

import { View } from 'react-native';
import styles from './styles';
const ICON_COLOR = '#6A8F00';
const NoConnectionCard = () => {
  return (
    <View style={styles.wrapper}>
      <InfoIcon color={ICON_COLOR} size={16} />

      <View
        style={{
          flex: 1,
        }}
      >
        <StyledText variant="b2-b">Oops!</StyledText>
        <StyledText style={styles.textWrapper} variant="c1-m">
          We could not generate top suggestions. Looks like you are the first in
          your friends to join us, bring ‘em all to Schmooze ;)
        </StyledText>
      </View>
    </View>
  );
};

export default NoConnectionCard;
