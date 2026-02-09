import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bDot: {
    backgroundColor: colors.common.white,
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  bDotActive: {
    backgroundColor: colors.typography.blueDisabled_2,
    borderRadius: 6,
    height: 6,
    width: 12,
  },
  contentWrapper: { gap: dimensions[3] },
  gDot: {
    backgroundColor: colors.greenShades.greenDull2,
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  gDotActive: {
    backgroundColor: colors.greenShades.gShadesGreen_4,
    borderRadius: 6,
    height: 6,
    width: 12,
  },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: 0,
    overflow: 'hidden',
  },
  paginationBWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    paddingTop: 20,
  },
  paginationStyles: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
    position: 'absolute',
    top: 12,
  },
  tile: {
    backgroundColor: colors.common.white,
    flex: 1,
  },
});

export default styles;
