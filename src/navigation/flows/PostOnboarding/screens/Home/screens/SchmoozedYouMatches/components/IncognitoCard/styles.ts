import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    height: 90,
    width: 75,
  },
  text: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.others.blueL5,
    borderRadius: dimensions[4],
    gap: dimensions[5],
    marginBottom: 56,
    padding: dimensions[6],
  },
});

export default styles;
