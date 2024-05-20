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
    backgroundColor: colors._newColors.common.black,
    flex: 1,
    opacity: 0.7,
  },
  headerWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.others.blueL5,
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
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    width: '100%',
  },
  rowWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    marginVertical: 16,
  },
  subText: { color: colors._newColors.typography.onyx },
  textView: {
    gap: 4,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
