import { Image } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';

const NoSuggestionsState = () => {
  return (
    <>
      <StyledText style={styles.text} variant="b2-m">
        Out of matches within your preferred settings. Edit preferences to see
        more
      </StyledText>
      <Image
        source={require('@images/common/globe.webp')}
        style={styles.icon}
      />
    </>
  );
};

export default NoSuggestionsState;
