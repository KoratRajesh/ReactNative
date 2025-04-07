import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: { paddingHorizontal: 20 },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[15],
    padding: dimensions[5],
  },
  divider: {
    backgroundColor: colors.divider.dividerBlueDiv + convertBase100ToHex(20),
    height: 1.2,
    width: '100%',
  },
  footer: {
    bottom: 0,
    left: 0,
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    right: 0,
  },
  headerButton: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    justifyContent: 'center',
    width: dimensions[8],
  },
  headerButtonWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
  },
  headerWrap: {
    left: 0,
    position: 'absolute',
    right: 0,
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    position: 'relative',
  },
  innerWrapper: {
    flex: 1,
    gap: 8,
  },
  subtitleWrap: {
    paddingHorizontal: dimensions[5],
  },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
