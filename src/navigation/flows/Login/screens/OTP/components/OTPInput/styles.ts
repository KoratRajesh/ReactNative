import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  digitBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: borderRadii['xs'],
    flex: 1,
    height: dimensions[11],
    justifyContent: 'center',
    maxWidth: dimensions[10.5],
  },
  digitBoxList: {
    ...StyleSheet.absoluteFillObject,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
  },
  digitInput: { backgroundColor: colors.transparent },
  textInput: { opacity: 0 },
  wrapper: { flexDirection: 'row' },
});

export default styles;
