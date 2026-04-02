import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgImage: StyleSheet.absoluteFillObject,
  complimentIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  container: {
    aspectRatio: 2.5,
    width: Dimensions.get('window').width - dimensions[9],
  },
  title: {
    color: colors.background.tidalGreen,
  },
  titleText: {
    color: colors.greenShades.gShadesGreen_8,
  },
  tryNowWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderColor: colors.background.tidalGreen,
    borderRadius: borderRadii.full,
    borderWidth: 1,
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
    borderRadius: borderRadii.xl,
    gap: dimensions[3],
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
});

export default styles;
