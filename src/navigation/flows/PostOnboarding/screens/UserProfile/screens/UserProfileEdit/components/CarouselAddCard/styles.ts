import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderColor: colors.lilacPurple,
    borderRadius: borderRadii['md'],
    borderStyle: 'dashed',
    borderWidth: borderWidths.thicker,
    height: '100%',
    justifyContent: 'center',
    position: 'relative',
  },
});

export default styles;
