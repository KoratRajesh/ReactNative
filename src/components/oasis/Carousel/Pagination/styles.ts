import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const bg_color = 'rgba(255,255,255,0.6)';
const styles = StyleSheet.create({
  container: {
    backgroundColor: bg_color,
    borderRadius: dimensions[2],
    overflow: 'hidden',
    transform: [
      {
        rotateZ: '0deg',
      },
    ],
  },
  innerWrapper: {
    backgroundColor: colors._newColors.background.tidalGreen,
    flex: 1,
    height: 4,
  },
});

export { styles };
