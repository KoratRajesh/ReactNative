import FastImage from 'react-native-fast-image';
import { View } from 'react-native';

import { StyledText } from '@components';
import styles from './styles';
import { useAppAssets } from '@hooks';

const MoreMatchesCard = () => {
  const { data: gif } = useAppAssets({
    select: (data) => data.gifs['unlock-people'],
  });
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
        <FastImage source={{ uri: gif }} style={styles.gif} />
      </View>
      <View style={styles.lock}>
        <FastImage
          resizeMode="contain"
          source={require('@images/schmoozed-you-matches-screen/lock.webp')}
          style={{ height: 24, width: 19 }}
        />
      </View>
    </View>
  );
};

export default MoreMatchesCard;
