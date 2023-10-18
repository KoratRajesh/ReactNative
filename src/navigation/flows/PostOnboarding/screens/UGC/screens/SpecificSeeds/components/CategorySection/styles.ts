import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  categoryImage: { height: dimensions[6], width: dimensions[6] },
  categoryTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.chillGrey1,
    borderBottomColor: colors.dGray,
    borderBottomWidth: 0.8,
    borderTopLeftRadius: dimensions[2],
    borderTopRightRadius: dimensions[2],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },
});

export default styles;
