import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: StyleSheet.absoluteFillObject,
  complimentIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  container: {
    aspectRatio: 2.5,
    width: Dimensions.get('window').width - dimensions[6],
  },
  title: {
    color: colors.background.tidalGreen,
  },
  tryNowWrap: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[9],
    paddingHorizontal: dimensions[4],
  },
  whiteColorText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  whiteText: {
    color: colors.common.white,
    paddingBottom: dimensions[2],
    paddingTop: dimensions[1],
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    padding: dimensions[5],
  },
});

export default styles;
