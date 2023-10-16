import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  button: { borderRadius: borderRadii.full },
  buttonIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[6],
  },
  buttonsRow: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
  },
  buttonsWrapper: {
    flex: 1,
    gap: dimensions[7],
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.pompeiiGrey,
    borderColor: colors.paleBlue,
    borderRadius: dimensions[3],
    elevation: 10,
    flex: 1,
    marginBottom: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingVertical: dimensions[6],
    shadowColor: colors.black,
    shadowOffset: {
      width: 12,
      height: 4,
    },
    shadowOpacity: 0.5,
    shadowRadius: 6,
  },
});

export default styles;
