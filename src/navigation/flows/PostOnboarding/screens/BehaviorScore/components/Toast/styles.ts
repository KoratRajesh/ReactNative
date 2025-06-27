import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

export const styles = StyleSheet.create({
  centerContent: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    height: 26,
    justifyContent: 'center',
    left: '50%',
    position: 'absolute',
    top: '50%',
    transform: [{ translateX: -13 }, { translateY: -13 }],
    width: 26,
  },
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  gradientBackground: {
    borderRadius: borderRadii.full,
    height: dimensions[13],
    // left: 0,
    // position: 'absolute',
    // top: 0,
    width: dimensions[13],
    alignItems:"center",
    justifyContent:"center"
  },
  imageStyle: {
    borderRadius: borderRadii.full,
    height: dimensions[5],
    width: dimensions[5],
  },
  outerContainer: {
    marginBottom: dimensions[11],
    marginHorizontal: dimensions[5],
  },
  progressRingContainer: {
    height: dimensions[14],
    position: 'relative',
    width: dimensions[14],
    transform:[{scale:1.15}],
  },
  spacer: {
    width: dimensions[4],
  },
  titleText: {
    flex: 1,
  },
  toastContainer: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
  },
});
