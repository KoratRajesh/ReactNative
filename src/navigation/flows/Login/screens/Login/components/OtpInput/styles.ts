import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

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
    flexDirection: 'row',
    gap: dimensions[2],
  },
  digitInput: { backgroundColor: colors.transparent },
  textInput: { opacity: 0 },
  wrapper: { flexDirection: 'row' },
});

export default styles;
