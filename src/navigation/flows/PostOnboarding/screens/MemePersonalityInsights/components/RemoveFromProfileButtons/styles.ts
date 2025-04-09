import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonText: {
    color: colors.background.tidalGreen,
  },
  buttonWrapper: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
  },
});

export default styles;
