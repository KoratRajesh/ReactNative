import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';
import { View } from 'react-native';

const ChangeProfilePicState = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="b2-m">
        Update your profile picture to unlock matchrecs
      </StyledText>
      <FastImage
        source={require('@images/meme-swipe-screen/profile-pic-icon.webp')}
        style={styles.image}
      />
    </View>
  );
};

export default ChangeProfilePicState;
