import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const chipBg = '#DAF5F9';
const chipText = '#0C6267';
const styles = StyleSheet.create({
  balance: { color: chipText, top: -1 },
  button: { borderRadius: borderRadii.full },
  buttonIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[6],
  },
  buttonsRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[4],
    justifyContent: 'center',
  },
  buttonsWrapper: {
    flex: 1,
    gap: dimensions[7],
    width: '100%',
  },
  supervibeBalance: {
    alignSelf: 'center',
    backgroundColor: chipBg,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: 2,
    bottom: -9,
    paddingHorizontal: 8,
    paddingVertical: 2,
    position: 'absolute',
  },
  wrapper: {
    alignItems: 'center',
    borderRadius: dimensions[4],
    borderWidth: 2,
    flex: 1,
    marginBottom: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingVertical: dimensions[6],
  },
});

export default styles;
