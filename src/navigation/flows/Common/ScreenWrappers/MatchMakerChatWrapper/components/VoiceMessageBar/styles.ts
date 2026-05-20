import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const PILL_BG = colors.primary.blueShadesBlue_1; // #0D3B5C

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 4,
    paddingVertical: 6,
    width: '100%',
  },
  pauseButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_2,
    borderRadius: borderRadii.full,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  pill: {
    alignItems: 'center',
    backgroundColor: PILL_BG,
    borderRadius: borderRadii.full,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  sideButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 28,
  },
  testButton: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  timer: {
    color: colors.common.white,
    minWidth: 34,
  },
  dimmed: {
    opacity: 0.4,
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
