import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';

const ChangeProfilePicState = () => {
  return (
    <>
      <StyledText style={styles.text} variant="b2-m">
        Update your profile picture to unlock matchrecs
      </StyledText>
      <FastImage
        source={require('@images/meme-swipe-screen/profile-pic-icon.webp')}
        style={styles.image}
      />
    </>
  );
};

export default ChangeProfilePicState;
