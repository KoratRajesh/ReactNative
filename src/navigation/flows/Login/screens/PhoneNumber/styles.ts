import { StyleSheet } from 'react-native';

import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';

const TITLE_COLOR = '#587B92';
const DIVIDER_LINE_COLOR = '#5993BA';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    gap: dimensions[8],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingVertical: dimensions[8],
  },
  dividerLine: {
    backgroundColor: DIVIDER_LINE_COLOR,
    borderRadius: borderRadii['sm'],
    flex: 1,
    height: stroke['md'],
  },
  dividerText: { color: colors.onyx },
  dividerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  doge: {
    aspectRatio: 1 / 1,
    height: dimensions[12],
  },
  header: {
    gap: dimensions[3],
    paddingBottom: dimensions[6.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  headerDoodle: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.35,
  },
  socialButtonsWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[8],
    justifyContent: 'center',
  },
  title: { color: TITLE_COLOR },
});

export default styles;
