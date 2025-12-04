import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  infoTextWrap: { gap: dimensions[2] },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[2],
    height: '40%',
    justifyContent: 'center',
    paddingTop: dimensions[11],
  },
  matchLocationImage: {
    height: 111,
    width: 60,
  },
  topTag: {
    color: colors.primary.blueShadesBlue_1,
    letterSpacing: 1,
  },
  travelPassContentWrap: {},
  travelPassHeader: {
    alignSelf: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderRadius: borderRadii.full,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
    position: 'absolute',
  },
  travelPassWrap: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    height: '60%',
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[12],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
