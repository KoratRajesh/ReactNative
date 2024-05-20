import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: { aspectRatio: 1, borderRadius: dimensions[1] },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  text: { color: colors._newColors.typography.onyx, flex: 1 },
  thunderIcon: { aspectRatio: 1, height: 20 },
  wrapper: {
    backgroundColor: colors._newColors.background.arcticBlue,
    borderRadius: dimensions[3],
    flexDirection: 'column',
    gap: dimensions[2],
    marginHorizontal: dimensions[5],
    marginTop: 8,
    padding: dimensions[2],
  },
});

export default styles;
