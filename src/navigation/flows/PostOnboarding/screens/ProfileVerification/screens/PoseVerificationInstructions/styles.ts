import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bulletItem: {
    color: colors.typography.onyx,
    marginTop: dimensions[2],
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    gap: 12,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 24,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
    position: 'absolute',
    right: 0,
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
    gap: dimensions[3],
    justifyContent: 'center',
  },
  instructionImage: {
    borderTopRightRadius: borderRadii['sm'],
    height: dimensions[15],
    position: 'absolute',
    right: -7,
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
  verificationIcon: {
    aspectRatio: 1,
    bottom: 8,
    height: 24,
    position: 'absolute',
    right: 8,
  },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    flex: 1,
    gap: dimensions[4],
    padding: dimensions[5],
  },
});

export default styles;
