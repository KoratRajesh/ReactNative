import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  backdrop: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  button: {
    alignContent: 'center',
    alignSelf: 'flex-end',
    backgroundColor: colors.background.arcticBlue,
    borderBottomLeftRadius: 12,
    borderTopLeftRadius: 12,
    justifyContent: 'center',
    padding: dimensions[1.5],
    paddingRight: dimensions[3],
  },
  contentWrapper: {
    bottom: dimensions[20],
    position: 'absolute',
    right: 0,
  },
  gradient: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  iconWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    padding: dimensions[4],
    width: 52,
  },
  tooltip: {
    backgroundColor: colors.greenShades.gShadesGreen_10,
    borderRadius: borderRadii.sm,
    marginRight: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  triangleWrapper: {
    alignSelf: 'flex-end',
    marginBottom: dimensions[4],
    marginRight: dimensions[9],
  },
});
