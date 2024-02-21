import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const CARD_COLOR = '#C8E5F9';
const bg_color = 'rgba(0,0,0,0.3)';
const styles = StyleSheet.create({
  bulletItem: {
    color: colors.onyxBlue,
    marginTop: dimensions[2],
  },
  buttonWrapper: {
    backgroundColor: colors.blueL2,
    bottom: 0,
    gap: 8,
    left: 0,
    paddingBottom: 24,
    paddingHorizontal: dimensions[5],
    paddingTop: 12,
    position: 'absolute',
    right: 0,
  },
  header: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  instructionImage: {
    borderTopRightRadius: borderRadii['sm'],
    height: dimensions[15],
    position: 'absolute',
    right: -7,
    top: 2,
    width: dimensions[14],
  },
  instructionWrapper: {
    backgroundColor: CARD_COLOR,
    borderRadius: borderRadii['sm'],
    marginTop: dimensions[2],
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
