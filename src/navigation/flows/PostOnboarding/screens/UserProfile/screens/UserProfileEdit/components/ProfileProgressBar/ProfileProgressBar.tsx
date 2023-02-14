import { View } from 'react-native';
import { ProgressBar, StyledText } from '@schmoozedating/oasis';
import { colors } from '@schmoozedating/oasis/foundation';

import { useUserDetailsPercentComplete } from '@hooks';

import styles from './styles';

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
