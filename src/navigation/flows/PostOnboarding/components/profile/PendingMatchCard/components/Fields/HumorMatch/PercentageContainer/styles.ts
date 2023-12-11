import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: dimensions[5],
    borderWidth: 1.5,
    width: dimensions[10],
  },
  avatarWrapper: { flexDirection: 'row' },
  backgroundImage: {
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    ...StyleSheet.absoluteFillObject,
    opacity: 0.15,
  },
  compatibilityImage: { height: 42, width: 260 },
  humorScoreWrapper: { alignItems: 'center', flexDirection: 'row', gap: 16 },
  wrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    borderColor: colors.darkGreen,
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    borderWidth: 1.75,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[5],
    width: Dimensions.get('screen').width - 2 * (dimensions[5] + dimensions[4]),
  },
});

export default styles;
