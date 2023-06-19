import { LinearGradient } from 'expo-linear-gradient';
import type { GradientOverlayProps } from './types';
import { styles } from './styles';

const GradientOverlay = ({
  children,
  colors,
  end,
  start,
}: GradientOverlayProps) => {
  return (
    <LinearGradient
      colors={colors}
      end={{ x: 0.5, y: end }}
      start={{ x: 0.5, y: start }}
      style={styles.gradient}
    >
      {children}
    </LinearGradient>
  );
};
export default GradientOverlay;
