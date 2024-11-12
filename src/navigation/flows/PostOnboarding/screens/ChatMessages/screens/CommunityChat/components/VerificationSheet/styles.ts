import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 375 / 292,
    backgroundColor: colors.common.black,
    flex: 1,
    width: '100%',
  },
  bottomWrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
  buttonWrapper: { gap: dimensions[3] },
  centeredText: {
    flex: 1,
    textAlign: 'center',
  },
  guidelinesWrapper: {
    borderColor: colors.divider.dividerWhiteDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    gap: dimensions[2],
    padding: dimensions[3],
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 14,
    height: 6,
    position: 'absolute',
    top: dimensions[2],
    width: 60,
  },
  option: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[2],
    marginBottom: dimensions[1],
  },
  title: {
    alignSelf: 'center',
    bottom: 12,
    color: colors.common.white,
    paddingHorizontal: dimensions[5],
    position: 'absolute',
  },
  wrapper: {
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    gap: 24,
    overflow: 'hidden',
  },
});

export default styles;
