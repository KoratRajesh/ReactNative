import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    borderColor: colors.lilacPurple,
    borderRadius: borderRadii.lg,
    borderStyle: 'dashed',
    borderWidth: borderWidths.normal,
    flex: 1,
    justifyContent: 'center',
  },
});

export default styles;
