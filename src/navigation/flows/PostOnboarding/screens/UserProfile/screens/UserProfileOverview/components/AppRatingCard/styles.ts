import { colors, dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingVertical: dimensions[3],
  },
  homieImage: {
    height: 52,
    width: 60,
  },
  icon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  innerWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[4],
  },
  title: { color: colors.typography.onyx, flexWrap: 'wrap' },
  titleTextContainer: { flexDirection: 'column', flex: 1, gap: dimensions[1] },
  wrapper: {
    backgroundColor: newColors.background.backgroundWhite,
    borderColor: newColors.divider.dividerBlueDiv,
    borderRadius: dimensions[5],
    borderWidth: 1.2,
    marginHorizontal: dimensions[5],
  },
});

export default styles;
