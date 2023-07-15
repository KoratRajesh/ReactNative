import { Dimensions, StyleSheet } from 'react-native';
import { gridSystem, dimensions, colors } from '@foundation';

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
  footerText: { color: colors.white },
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
    borderColor: colors.white,
    borderWidth: 1,
    height: 16,
  },
  pressablePlay: {
    aspectRatio: 1,
    height: 64,
    left: Dimensions.get('screen').width / 2 - 32,
    position: 'absolute',
    top: '50%',
  },
  wrapper: {
    backgroundColor: colors.black,
    flex: 1,
  },
});

export { styles };
