import { dimensions, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[7],
    padding: dimensions[4],
  },
  gif: { borderRadius: dimensions[3], height: dimensions[45], width: '100%' },
  text: { alignSelf: 'center' },
  titleWrapper: { gap: dimensions[4] },

  wrapper: {
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
