import { StyleSheet } from 'react-native';

import {
  dimensions,
  gridSystem,
  borderWidths,
  borderRadii,
  colors,
} from '@foundation';

const TITLE_COLOR = '#396B8B';

const styles = StyleSheet.create({
  doge: {
    aspectRatio: 1 / 1,
    height: dimensions[13],
  },
  footerCard: {
    gap: dimensions[3],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  footerDoodle: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.7,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
  },
  image: {
    height: dimensions[4],
    width: dimensions[4],
  },
  innerScrollWrapper: { gap: dimensions[6] },
  preferenceButtonText: {
    color: colors.primary.yaleBlue,
  },
  preferenceButtonWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['thick'],
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[9],
    marginBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  scrollWrapper: { gap: dimensions[20] },
  title: { color: TITLE_COLOR },
  titleAlign: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    position: 'relative',
  },
});

export default styles;
