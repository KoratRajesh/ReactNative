import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  categoryImage: { height: dimensions[6], width: dimensions[6] },
  categoryTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  divider: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_3,
    height: 1.2,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors._newColors.monoVariants.chillGrey_1,
    borderTopLeftRadius: dimensions[2],
    borderTopRightRadius: dimensions[2],
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[3],
  },
  seedsSection: {
    backgroundColor: colors._newColors.common.white,
    borderBottomLeftRadius: dimensions[2],
    borderBottomRightRadius: dimensions[2],
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
  },
  wrapper: {
    alignSelf: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    elevation: 4,
    shadowColor: colors._newColors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    width: Dimensions.get('screen').width - 2 * dimensions[5],
  },
});

export default styles;
