import { dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: dimensions[5],
    borderWidth: 2,
    width: dimensions[10],
  },
  avatarWrapper: { flexDirection: 'row' },
  backgroundImage: {
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    ...StyleSheet.absoluteFillObject,
    opacity: 0.1,
  },
  compatibilityImage: { aspectRatio: 4.9, height: dimensions[11] },
  humorScoreWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    marginTop: 12,
  },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    borderWidth: 1.2,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[5],
    width: Dimensions.get('screen').width - 2 * (dimensions[5] + dimensions[4]),
  },
});

export default styles;
