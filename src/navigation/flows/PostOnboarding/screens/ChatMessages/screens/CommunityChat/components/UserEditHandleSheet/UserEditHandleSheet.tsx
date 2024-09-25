import { View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';
import FastImage from 'react-native-fast-image';

const UserEditHandleSheet = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <FastImage
            source={require('@assets/images/common/pronouns.webp')}
            style={styles.headerIcon}
          />
          <StyledText variant="h4">Edit your handle</StyledText>
        </View>
        <StyledText style={styles.headerDescription} variant="b2-m">
          Choose a unique handle name to start chatting. This will be your
          identity in the group
        </StyledText>
      </View>
    </View>
  );
};

export default UserEditHandleSheet;
