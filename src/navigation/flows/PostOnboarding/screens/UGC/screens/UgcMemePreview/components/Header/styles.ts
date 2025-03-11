import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    alignItems: 'center',
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[8],
    justifyContent: 'center',
    width: dimensions[8],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  headerText: {
    color: colors.typography.tDisabled,
  },
});

export default styles;
