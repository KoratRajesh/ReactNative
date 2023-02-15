import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.onyx,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[3],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
