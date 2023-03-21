import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const CARD_RADIUS = borderRadii['lg'];
const CARD_BORDER = borderWidths['normal'];

const styles = StyleSheet.create({
  card: {
    borderBottomLeftRadius: CARD_RADIUS - CARD_BORDER,
    borderBottomRightRadius: CARD_RADIUS - CARD_BORDER,
    flex: 1,
  },
  detailsWrapper: {
    gap: dimensions[8],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[7],
  },
  fieldIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[4],
  },
  footer: {
    alignItems: 'center',
    backgroundColor: colors.pompeiiGrey,
    paddingBottom: dimensions[11],
    paddingTop: dimensions[9],
    width: '100%',
  },
  indicatorWrapper: {
    position: 'absolute',
    right: dimensions[3],
    top: dimensions[3],
  },
  wrapper: {
    backgroundColor: colors.white,
    borderColor: colors.black,
    borderRadius: CARD_RADIUS,
    borderWidth: CARD_BORDER,
    flex: 1,
    overflow: 'hidden',
  },
});

export default styles;
