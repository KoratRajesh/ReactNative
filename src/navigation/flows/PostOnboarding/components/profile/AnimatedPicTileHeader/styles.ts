import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionIcon: { aspectRatio: 1, height: 24 },

  actionWrapper: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.matchRecCard,
    borderColor: colors.greenShades.greenDull2,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    marginHorizontal: 16,
    paddingVertical: 12,
  },
});

export default styles;
