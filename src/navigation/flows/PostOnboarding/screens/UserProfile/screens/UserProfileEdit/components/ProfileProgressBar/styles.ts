import { StyleSheet } from 'react-native';
import { dimensions, textVariants } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  percentText: { lineHeight: textVariants['b2-m'].fontSize },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
});

export default styles;
