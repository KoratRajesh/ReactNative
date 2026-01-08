import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    textAlign: 'center',
  },
  headerWrapper: {
    gap: dimensions[2],
  },
  icon: {
    flex: 1,
  },
  iconWrap: {
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.common.white,
    borderRadius: borderRadii.xs,
    borderWidth: borderWidths.thicker,
    bottom: -16,
    height: dimensions[8],
    padding: 4,
    position: 'absolute',
  },
  image: {
    borderRadius: borderRadii.md,
    flex: 1,
  },
  imageWrapper: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[22],
  },
  subtitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[1],
  },
});

export default styles;
