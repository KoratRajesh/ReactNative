import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  categoryImage: { height: dimensions[6], width: dimensions[6] },
  categoryItem: {
    alignItems: 'center',
    backgroundColor: colors.chillGrey1,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  categoryList: { gap: dimensions[4], paddingBottom: 32 },
});

export default styles;
