import { StyleSheet } from 'react-native';
import {
  borderRadii,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  countryCodeWrapper: {
    alignItems: 'center',
    backgroundColor: colors.chalkPurple,
    borderRadius: borderRadii['2xs'],
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
  },
  dogeContainer: {
    gap: dimensions[7],
    padding: dimensions[5],
  },
  inputField: {
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[2],
  },
});

export default styles;
