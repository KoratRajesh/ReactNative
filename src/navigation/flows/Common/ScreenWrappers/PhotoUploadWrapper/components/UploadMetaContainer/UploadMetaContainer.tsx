import { View } from 'react-native';

import { InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';

const UploadMetaContainer = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.icon}>
        <InfoIcon color={colors.primary.yaleBlue} />
      </View>
      <View style={styles.textWrapper}>
        <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
          Upload your photos bindass!
        </StyledText>
        <StyledText variant="b2-m">
          No one can take screenshots of photos or details you add to your
          profile
        </StyledText>
      </View>
    </View>
  );
};

export default UploadMetaContainer;
