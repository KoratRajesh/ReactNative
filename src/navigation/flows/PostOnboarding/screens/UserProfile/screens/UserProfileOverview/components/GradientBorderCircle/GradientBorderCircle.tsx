import { Props } from './types';
import { Show, StyledText } from '@components';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import styles from './styles';

const GradientBorderCircle = ({
  score,
  backgroundColor,
  textColor,
  variant = 'b1-m',
  isGreen,
}: Props) => {
  return (
    <View style={styles.progressView}>
      <LinearGradient
        colors={isGreen ? ['#00CD7B', '#CDE71F'] : ['#FF5E00', '#FBCC40']}
        end={{ y: 0, x: 0 }}
        start={{ x: 1, y: 0 }}
        style={styles.progressBg}
      />
      <View style={[styles.progressInfoView, { backgroundColor }]}>
        <Show when={!backgroundColor}>
          <LinearGradient
            colors={['#03253A', '#093B5D']}
            end={{ y: 1, x: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.progressBg}
          />
        </Show>
        <StyledText style={{ color: textColor }} variant={variant}>
          {score}
        </StyledText>
      </View>
    </View>
  );
};

export default GradientBorderCircle;
