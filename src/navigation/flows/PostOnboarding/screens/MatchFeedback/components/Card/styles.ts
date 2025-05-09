import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';
import { convertBase100ToHex } from '@utils';

const CARD_RADIUS = borderRadii['lg'];
const CARD_BORDER = borderWidths['normal'];

const styles = StyleSheet.create({
  card: {
    borderBottomLeftRadius: CARD_RADIUS - CARD_BORDER,
    borderBottomRightRadius: CARD_RADIUS - CARD_BORDER,
    flex: 1,
    gap: dimensions[4],
  },
  contentContainerStyle: {
    gap: dimensions[9],
    paddingVertical: dimensions[8],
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
  indicatorWrapper: {
    position: 'absolute',
    right: dimensions[1],
    top: dimensions[28],
  },
  lottie: { aspectRatio: 1, height: dimensions[15] },
  lottieView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  scrollViewBottom: {
    paddingBottom: dimensions[22],
  },
  submitButton: {
    flexDirection: 'row',
    marginLeft: 'auto',
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
  submitButtonWrapper: {
    backgroundColor: colors.background.white + convertBase100ToHex(80),
    bottom: 0,
    position: 'absolute',
    width: '100%',
  },
  wrapper: {
    flex: 1,
    overflow: 'hidden',
  },
});

export default styles;
