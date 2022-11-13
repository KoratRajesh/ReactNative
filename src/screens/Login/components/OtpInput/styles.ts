import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  digitBox: {
    alignItems: 'center',
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths.thick,
    flex: 1,
    height: dimensions[11],
    justifyContent: 'center',
  },
  digitBoxList: {
    ...StyleSheet.absoluteFillObject,
    flex: 1,
  },
  digitInput: { backgroundColor: colors.transparent },
  textInput: { opacity: 0 },
  wrapper: { flexDirection: 'row' },
});

export default styles;
