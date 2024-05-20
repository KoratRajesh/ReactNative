import { View } from 'react-native';

import { ProgressBar, StyledText } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { colors } from '@foundation';

const ProfileProgressBar = () => {
  const { data: percentComplete = 10 } = useUserDetailsQuery({
    select: (data) => data.profileCompletionPercentage,
  });

  return (
    <View style={styles.wrapper}>
      <View
        style={{
          flex: 1,
        }}
      >
        <ProgressBar
          backgroundColor={colors.divider.dividerBlueDiv}
          color={colors.primary.yaleBlue}
          progress={percentComplete}
          variant="sm"
        />
      </View>
      <StyledText style={styles.percentText} variant="b2-m">
        {percentComplete}%
      </StyledText>
    </View>
  );
};

export default ProfileProgressBar;
