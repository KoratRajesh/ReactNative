import { Props } from './types';
import { StyledText } from '@components';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';
import { colors } from '@foundation';

const GradientBorderCircle = ({
  score,
  backgroundColor = colors.typography.vampireBlack,
  textColor = colors.background.white,
}: Props) => {
  return (
    <View style={styles.progressView}>
      <LinearGradient
        colors={['#00CDA4', '#E0E069', '#FE8600']}
        end={{ y: 0, x: 0 }}
        start={{ x: 1, y: 0 }}
        style={styles.progressBg}
      />
      <View style={[styles.progressInfoView, { backgroundColor }]}>
        <StyledText style={{ color: textColor }} variant="b1-m">
          {score}
        </StyledText>
      </View>
    </View>
  );
};

export default GradientBorderCircle;
