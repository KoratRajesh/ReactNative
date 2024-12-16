import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    bottom: 0,
    elevation: 10,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    paddingVertical: 12,
    position: 'absolute',
    right: 0,
    shadowColor: colors.common.black,
    shadowOffset: {
      height: -4,
      width: -4,
    },
    shadowOpacity: 0.1,
    width: '100%',
  },
  remainingCharacters: { color: colors.typography.tDisabled },
  saveButtonWrap: { marginLeft: 'auto' },
});

export default styles;
