import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: dimensions[2],
    overflow: 'hidden',
    transform: [
      {
        rotateZ: '0deg',
      },
    ],
  },
  innerWrapper: {
    backgroundColor: colors.tidalGreen,
    flex: 1,
    height: 4,
  },
});

export { styles };
