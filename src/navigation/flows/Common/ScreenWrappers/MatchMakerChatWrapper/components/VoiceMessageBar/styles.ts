import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingVertical: 6,
    width: '100%',
  },
  dimmed: {
    opacity: 0.4,
  },
  pauseButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_0,
    borderRadius: borderRadii.full,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  pill: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: 8,
    padding: dimensions[2],
    width: 183,
  },
  sideButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 28,
  },
  timer: {
    color: colors.primary.blueShadesBlue_8,
    minWidth: 34,
  },
  waveBar: {
    backgroundColor: colors.common.white,
    borderRadius: 2,
    width: 3,
  },
  waveform: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 3,
    justifyContent: 'center',
  },
});

export default styles;
