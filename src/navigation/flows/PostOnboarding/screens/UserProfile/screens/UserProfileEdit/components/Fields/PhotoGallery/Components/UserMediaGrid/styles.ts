import { MARGIN } from '@components/shared/SortableList/config';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  aiPickerTetx: {
    color: colors.background.tidalGreen,
    fontFamily: GTMaruFont.Regular,
    fontSize: 10,
    letterSpacing: 1,
    lineHeight: 14,
  },
  aiPickerWrap: {
    alignItems: 'center',
    borderBottomLeftRadius: borderRadii.sm,
    borderBottomRightRadius: borderRadii.sm,
    bottom: 0,
    height: dimensions[9],
    left: 0,
    overflow: 'hidden',
    paddingTop: dimensions[4.5],
    position: 'absolute',
    right: 0,
  },
  card: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderStyle: 'solid',
    flex: 1,
    justifyContent: 'center',
  },
  cardBgWrap: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    borderRadius: borderRadii.sm,
    flex: 1,
  },
  cardWrap: { flex: 1, margin: MARGIN },
  crossButton: {
    position: 'absolute',
    right: -3,
    top: -4,
  },
  gradientBg: StyleSheet.absoluteFillObject,
  image: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3] - 1,
    flex: 1,
  },
  loader: { aspectRatio: 1, height: dimensions[10] },
  mainTag: { bottom: 8, left: 8, position: 'absolute' },
  newAddButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: dimensions[3],
    height: dimensions[6],
    justifyContent: 'center',
    width: dimensions[6],
  },
  newEditButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: dimensions[2],
    height: dimensions[4],
    justifyContent: 'center',
    position: 'absolute',
    right: -4,
    top: -4,
    width: dimensions[4],
  },
  nonEmptyCard: {
    backgroundColor: colors.common.white,
    borderWidth: borderWidths.normal,
  },
  plusButton: {
    alignSelf: 'center',
    position: 'absolute',
    // top: '40%',
  },
  scrim: {
    backgroundColor: colors.common.black,
    height: '100%',
    opacity: 0.4,
    position: 'absolute',
    width: '100%',
  },
});

export { styles };
