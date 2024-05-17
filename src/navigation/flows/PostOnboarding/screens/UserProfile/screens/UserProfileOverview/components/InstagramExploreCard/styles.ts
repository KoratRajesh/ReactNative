import { borderRadii, dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footer: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 4,
    paddingVertical: dimensions[3],
  },
  icon: {
    aspectRatio: 1,
    position: 'absolute',
    right: 4,
    top: 4,
    width: 24,
  },
  image: { flex: 1 },
  imageWrapper: {
    aspectRatio: 1,
    borderRadius: 8,
    height: 100,
    marginRight: 8,
    overflow: 'hidden',
  },
  instaIcon: {
    aspectRatio: 1,
    height: 16,
  },
  lastImageStyles: {
    marginRight: 8,
  },
  postsWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingVertical: dimensions[4],
  },
  stories: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 60,
  },
  storiesWrapper: {
    alignSelf: 'center',
    flexDirection: 'column',
    gap: dimensions[1],
    marginLeft: dimensions[4],
    marginRight: dimensions[3],
  },
  wrapper: {
    backgroundColor: newColors.background.backgroundWhite,
    borderColor: newColors.divider.dividerBlueDiv,
    borderRadius: dimensions[5],
    borderWidth: 1.2,
    marginLeft: dimensions[5],
    marginRight: dimensions[5],
  },
});

export default styles;
