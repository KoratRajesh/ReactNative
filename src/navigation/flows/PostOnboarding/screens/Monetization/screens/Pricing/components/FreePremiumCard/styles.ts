import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    height: 32,
    width: 44,
  },
  text: {
    color: colors._newColors.typography.onyx,
    flex: 1,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.blueL5,
    borderColor: colors.paleBlue,
    borderRadius: dimensions[5],
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
});

export default styles;
