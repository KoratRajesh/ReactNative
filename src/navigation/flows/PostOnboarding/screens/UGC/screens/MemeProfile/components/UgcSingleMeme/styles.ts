import { Dimensions, StyleSheet, ViewStyle } from 'react-native';
const overAllMargin = 4;
const windowWidth = Dimensions.get('window').width;

export const commonItemStyles = (columns: number, index: number): ViewStyle => {
  const height = (windowWidth - overAllMargin * (columns + 1)) / columns;
  return {
    borderRadius: 4,
    marginLeft: index % columns === 0 ? 0 : overAllMargin,
    marginBottom: overAllMargin,
    aspectRatio: 1,
    height,
    overflow: 'hidden',
  };
};

const styles = StyleSheet.create({
  footerWrapper: {
    bottom: 4,
    position: 'absolute',
    width: '100%',
  },
  gradient: {
    bottom: 0,
    height: '25%',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  memeMedia: {
    flex: 1,
  },
  playButton: {
    aspectRatio: 1,
    height: 32,
    position: 'absolute',
  },
});

export default styles;
