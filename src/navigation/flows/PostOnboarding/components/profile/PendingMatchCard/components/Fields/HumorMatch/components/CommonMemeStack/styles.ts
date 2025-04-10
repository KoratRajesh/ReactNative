import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const BORDER_COLOR = '#0F2124';
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  image: {
    aspectRatio: 1,
    borderColor: BORDER_COLOR,
    borderRadius: borderRadii['2xs'],
    borderWidth: borderWidths.normal,
    width: dimensions[6],
  },
  insideWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    height: dimensions[9],
    paddingRight: dimensions[2],
  },
  memeInCommonText: {
    color: colors.background.tidalGreen,
  },
  wrapper: {
    alignSelf: 'center',
    borderRadius: borderRadii.full,
    marginTop: dimensions[2],
    overflow: 'hidden',
    padding: 1.2,
  },
});

export default styles;
