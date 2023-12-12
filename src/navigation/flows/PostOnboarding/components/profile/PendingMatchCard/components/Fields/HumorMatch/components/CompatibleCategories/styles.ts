import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  categoryText: { color: colors.tidalGreen, textAlign: 'center' },
  divider: { alignSelf: 'center' },
  leaves: {
    height: 41,
    width: 17,
  },
  tagsWrapper: {
    borderRadius: dimensions[3],
    gap: dimensions[3],
    paddingVertical: dimensions[4],
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[10],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
});

export default styles;
