import { StyleSheet } from 'react-native';
import {
  colors,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.chillGrey5,
    height: dimensions['px'],
    width: '100%',
  },
  iconWrapper: { marginLeft: dimensions[1.5] },
  optionsWrapper: {
    gap: dimensions[2.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
  },
});

export default styles;
