import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomInfo: { textAlign: 'center' },
  bulletItem: {
    color: colors.typography.onyx,
    marginTop: dimensions[2],
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    elevation: 10,
    gap: dimensions[3],
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[4],
    position: 'absolute',
    right: 0,
    shadowColor: colors.common.black,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  contentContainerStyle: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1.2,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  infoHeader: {
    alignItems: 'center',
  },
  infoHeaderInside: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderRadius: borderRadii.sm,
    padding: dimensions[3],
  },
  infoText: {
    color: colors.greenShades.gShadesGreen_3,
    textAlign: 'center',
  },
  insideWrap: { alignItems: 'center' },
  instructionImage: {
    borderTopRightRadius: borderRadii['sm'],
    height: dimensions[15],
    position: 'absolute',
    right: -16,
    top: -4,
    width: dimensions[14],
  },
  instructionWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['sm'],
    marginTop: dimensions[2],
    overflow: 'hidden',
    padding: dimensions[4],
    width: '100%',
  },
  poseImage: {
    borderRadius: 16,
    height: 300,
    width: 225,
  },
  tooltipIcon: { aspectRatio: 1.33, height: 14 },
  verificationIcon: {
    aspectRatio: 1,
    bottom: 8,
    height: 24,
    position: 'absolute',
    right: 8,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
