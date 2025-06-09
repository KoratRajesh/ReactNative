import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { LinearGradient } from 'expo-linear-gradient';
import { View, StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

const MemeReasonBottomSheet = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Why am I seeing this meme?</StyledText>
      <FastImage
        source={require('@images/meme-swipe-screen/confused.jpg')}
        style={styles.imageWrapper}
      />
      <LinearGradient
        style={styles.memeReasonWrapper}
        colors={[
          colors.common.transparent,
          colors.common.black + convertBase100ToHex(60),
          colors.common.black + convertBase100ToHex(80),
          colors.common.black,
        ]}
      >
        <StyledText style={{ color: colors.common.white }}>
          Our algorithm curates memes that you might like based on the type of
          memes you have right swiped in the past, current trends, and what
          others with similar preferences are liking.
        </StyledText>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  imageWrapper: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: 12,
    width: '100%',
  },
  memeReasonWrapper: {
    alignSelf: 'center',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    bottom: 16,
    left: 0,
    marginHorizontal: 20,
    padding: 16,
    position: 'absolute',
    right: 0,
  },
  wrapper: {
    gap: dimensions[3],
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
});

export default MemeReasonBottomSheet;
