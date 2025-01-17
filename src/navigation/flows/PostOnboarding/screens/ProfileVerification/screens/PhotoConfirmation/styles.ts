import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.4)';
const styles = StyleSheet.create({
  bulletItem: {
    color: colors.typography.onyx,
    marginTop: dimensions[2],
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
    position: 'absolute',
    right: 0,
  },
  header: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingBottom: dimensions[2],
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
  policyWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    marginTop: dimensions[5],
  },
  userImageBg: {
    backgroundColor: bg_color,
    ...StyleSheet.absoluteFillObject,
  },
  userImageWrapper: {
    aspectRatio: 0.75,
    borderRadius: 16,
    borderWidth: 2.4,
    overflow: 'hidden',
    width: '50%',
  },
  warning: {
    bottom: 8,
    height: 20,
    position: 'absolute',
    right: 8,
    width: 20,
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
