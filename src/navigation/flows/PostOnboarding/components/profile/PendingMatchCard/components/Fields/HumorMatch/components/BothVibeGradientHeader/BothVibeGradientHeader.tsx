import { StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import styles from './styles';

const COLORS = [
  'rgba(255, 255, 255, 0)',
  'rgba(245, 245, 245, 0)',
  'rgba(229, 229, 229, 0.14)',
  'rgba(255, 255, 255, 0.32)',
  'rgba(229, 229, 229, 0.14)',
  'rgba(245, 245, 245, 0)',
  'rgba(255, 255, 255, 0)',
];
const end = { x: 1, y: 0 };
const locations = [0, 0.05, 0.25, 0.5, 0.75, 0.95, 1] as const;
const start = { x: 0, y: 0 };
const BothVibeGradientHeader = () => {
  return (
    <View style={styles.bothVibeInsideWrapper}>
      <LinearGradient
        colors={COLORS}
        end={end}
        locations={locations}
        start={start}
        style={styles.howBothGradient}
      />
      <StyledText style={styles.bothVibeTitle} variant="b2-m">
        HERE’S HOW BOTH VIBE!
      </StyledText>
    </View>
  );
};

export default BothVibeGradientHeader;
