import { StyleSheet } from 'react-native';
import { gridSystem, dimensions, colors, borderRadii } from '@foundation';

const bg_color = 'rgba(0,0,0,0.80)';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  footer: {
    flexDirection: 'row',
    gap: dimensions[8.5],
    paddingBottom: dimensions[8],
    paddingTop: dimensions[5],
  },
  footerButton: { flexDirection: 'row', gap: 12 },
  footerText: { color: colors._newColors.common.white },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  modalWrapper: {
    flex: 1,
  },
  pipe: {
    alignSelf: 'center',
    borderColor: colors._newColors.common.white,
    borderWidth: 1,
    height: 16,
  },
  pressablePlay: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    height: dimensions[11],
    justifyContent: 'center',
    left: '40%',
    position: 'absolute',
    top: '40%',
    zIndex: 1,
  },
  replayButton: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii['full'],
    bottom: 4,
    height: dimensions[9],
    justifyContent: 'center',
    left: 4,
    position: 'absolute',
  },
  wrapper: {
    backgroundColor: colors._newColors.common.black,
    flex: 1,
  },
});

export { styles };
