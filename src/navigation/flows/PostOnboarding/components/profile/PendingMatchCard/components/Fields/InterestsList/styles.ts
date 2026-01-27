import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chipInside: {
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: dimensions[3],
  },
  contentWrapper: {
    borderTopLeftRadius: dimensions[4],
    borderTopRightRadius: dimensions[4],
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[5],
    paddingTop: dimensions[3],
  },
  emptyChipInside: {
    alignItems: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii.full,
    borderStyle: 'dashed',
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },
  headerWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  likeThumbIconWrap: { paddingRight: dimensions[4] },
  title: {
    color: colors.typography.vampireBlack,
    paddingLeft: dimensions[4],
  },
});

export default styles;
