import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    flex: 1,
  },
  bottomWrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
  buttonWrapper: { gap: dimensions[3] },
  centeredText: {
    textAlign: 'center',
  },
  gradient: {
    aspectRatio: 335 / 193,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    width: '100%',
  },
  guidelinesWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    gap: dimensions[2],
    padding: dimensions[3],
  },
  option: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  title: {
    alignSelf: 'center',
    bottom: 12,
    color: colors.common.white,
    position: 'absolute',
  },
  wrapper: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    gap: 20,
    overflow: 'hidden',
  },
});

export default styles;
