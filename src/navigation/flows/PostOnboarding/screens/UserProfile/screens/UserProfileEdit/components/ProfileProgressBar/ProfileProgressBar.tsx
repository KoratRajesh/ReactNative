import { View } from 'react-native';

import { ProgressBar, StyledText } from '@components';

import { useUserDetailsPercentComplete } from '@hooks';

import styles from './styles';
import { colors } from '@foundation';

const ProfileProgressBar = () => {
  const { percentComplete } = useUserDetailsPercentComplete();

  return (
    <View style={styles.wrapper}>
      <ProgressBar color={colors.comicYellow} progress={percentComplete} />
      <StyledText style={styles.percentText} variant="b2-m">
        {percentComplete}%
      </StyledText>
    </View>
  );
};

export default ProfileProgressBar;
