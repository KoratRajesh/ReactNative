import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    height: 90,
    width: 75,
  },
  text: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[4],
    gap: dimensions[5],
    marginBottom: 56,
    padding: dimensions[6],
  },
});

export default styles;
