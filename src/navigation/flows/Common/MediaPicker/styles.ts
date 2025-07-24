import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  closeButton: {
    backgroundColor: colors.common.black,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[1.5],
    transform: [{ scaleX: -1 }],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    marginBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
  },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
  },
});

export default styles;
