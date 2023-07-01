import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  button: { flex: 1 },
  buttonIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[6],
  },
  buttonsRow: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  buttonsWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[10],
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.pompeiiGrey,
    borderRadius: 12,
    marginBottom: 20,
    paddingBottom: dimensions[11],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[8],
  },
});

export default styles;
