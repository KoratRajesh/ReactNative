import { dimensions, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: colors.white,
    borderRadius: dimensions[5],
    gap: dimensions[7],
    padding: dimensions[4],
  },
  gif: { borderRadius: dimensions[3], height: dimensions[45], width: '100%' },
  titleWrapper: { gap: dimensions[4] },

  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
