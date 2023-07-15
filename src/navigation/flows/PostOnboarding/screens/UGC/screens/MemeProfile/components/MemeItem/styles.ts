import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  imageStyle: {
    borderRadius: dimensions[3],
    flex: 1,
  },
  innerWrapper: {
    flex: 1,
  },
  loadingStyles: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  media: {
    alignSelf: 'center',
    borderRadius: dimensions[3],
    height: dimensions[45],
    margin: dimensions[1],
    width: (Dimensions.get('screen').width - 16) / 2,
  },
  memeInfoIcon: { aspectRatio: 1, height: 12 },
  memeInfoItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginLeft: 'auto',
    marginRight: 4,
  },
  memeInfoText: { color: colors.white },
  memeModerationInfo: {
    alignSelf: 'flex-end',
    flexDirection: 'row',
    gap: dimensions[1],
    marginBottom: 4,
    paddingLeft: 4,
  },
  memeinfo: {
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: dimensions[2],
    position: 'relative',
    top: -dimensions[5],
  },
});

export { styles };
