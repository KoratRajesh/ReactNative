import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';

const ClearPhotoSheet = ({
  dismissUnclearPhotoSheet,
  unclearPhotoUri,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.text} variant="h3">
        Failed to update main photo
      </StyledText>
      <View>
        <FastImage source={{ uri: unclearPhotoUri }} style={styles.image} />
        <FastImage
          source={require('@images/profile-verification-screen/warning.webp')}
          style={styles.warning}
        />
      </View>
      <StyledText style={[styles.text, { color: colors.onyxBlue }]}>
        Your main photo needs to show your face clearly. So the previous photo
        has been made main photo again.
      </StyledText>
      <BaseButton label="Ok, got it!" onPress={dismissUnclearPhotoSheet} />
    </View>
  );
};

export default ClearPhotoSheet;
