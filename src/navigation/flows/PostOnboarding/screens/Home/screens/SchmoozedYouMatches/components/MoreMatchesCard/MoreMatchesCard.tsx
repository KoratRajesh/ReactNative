import FastImage from 'react-native-fast-image';
import { View } from 'react-native';

import { StyledText } from '@components';
import styles from './styles';

const MoreMatchesCard = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.topSection}>
        <View style={styles.textView}>
          <StyledText style={{ textAlign: 'center' }} variant="h4">
            You have more likes waiting!
          </StyledText>
          <StyledText style={{ textAlign: 'center' }} variant="b2-m">
            You can see the others who liked you once you respond to the above
            👆🏽 people!
          </StyledText>
        </View>
        <FastImage
          style={styles.gif}
          source={{
            uri: 'https://vormir.schmooze.tech/app-assets/gifs/unlock-people.gif',
          }}
        />
      </View>
      <View style={styles.lock}>
        <FastImage
          source={require('@images/schmoozed-you-matches-screen/lock.webp')}
          style={{ height: 24, width: 19 }}
        />
      </View>
    </View>
  );
};

export default MoreMatchesCard;
