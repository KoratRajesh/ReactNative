import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  categoryImage: { height: dimensions[6], width: dimensions[6] },
  categoryTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  divider: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
    height: 1.2,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors._newColors.monoVariants.chillGrey_1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[3],
  },
  seedsSection: {
    backgroundColor: colors._newColors.common.white,
    borderBottomLeftRadius: dimensions[3],
    borderBottomRightRadius: dimensions[3],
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
    borderColor: colors._newColors.monoVariants.chillGrey_2,
    borderRadius: 12,
    borderWidth: 1.2,
    marginHorizontal: 20,
    overflow: 'hidden',
  },
});

export default styles;
