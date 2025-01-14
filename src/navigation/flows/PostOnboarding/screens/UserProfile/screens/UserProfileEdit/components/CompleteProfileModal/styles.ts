import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: 36,
  },
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    flex: 1,
    opacity: 0.7,
  },
  headerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  iconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  infoWrapper: { gap: 4 },
  innerWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 16,
    width: '100%',
  },
  leadingIcon: {
    height: 16,
    width: 16,
  },
  rowWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    marginVertical: 16,
  },
  subText: { color: colors.typography.onyx },
  textView: {
    gap: 4,
  },
  titleText: {
    color: colors.typography.vampireBlack,
    flex: 1,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
