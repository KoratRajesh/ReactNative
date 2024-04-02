import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';

const ClearPhotoSheet = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="h3">
        Failed to update main photo
      </StyledText>
      <View>
        <FastImage
          source={{ uri: 'https://picsum.photos/536/354' }}
          style={styles.image}
        />
        <FastImage
          source={require('@images/profile-verification-screen/warning.webp')}
          style={styles.warning}
        />
      </View>
      <StyledText style={[styles.text, { color: colors.onyxBlue }]}>
        Your main photo needs to show your face clearly. So the previous photo
        has been made main photo again.
      </StyledText>
      <BaseButton label="Ok, got it!" />
    </View>
  );
};

export default ClearPhotoSheet;
