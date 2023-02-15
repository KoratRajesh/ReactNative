import { StyleSheet } from 'react-native';
import {
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  card: { paddingVertical: dimensions[2] },
  description: {
    marginBottom: dimensions[6],
    textAlign: 'center',
  },
  divider: {
    backgroundColor: colors.black,
    height: borderWidths.normal,
    width: '100%',
  },
  innerWrapper: {
    flex: 1,
    justifyContent: 'space-between',
    width: gridSystem.screenGrid.getWidthByColumns(6),
  },
  title: {
    marginBottom: dimensions[20],
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[28],
  },
});

export default styles;
