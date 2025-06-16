import { LinearGradient } from 'expo-linear-gradient';
import type { GradientOverlayProps } from './types';
import { styles } from './styles';

const GradientOverlay = ({
  children,
  colors,
  end,
  start,
  locations,
}: GradientOverlayProps) => {
  return (
    <LinearGradient
      colors={colors}
      end={end ? { x: 0.5, y: end } : undefined}
      locations={locations ? locations : undefined}
      start={start ? { x: 0.5, y: start } : undefined}
      style={styles.gradient}
    >
      {children}
    </LinearGradient>
  );
};
export default GradientOverlay;
