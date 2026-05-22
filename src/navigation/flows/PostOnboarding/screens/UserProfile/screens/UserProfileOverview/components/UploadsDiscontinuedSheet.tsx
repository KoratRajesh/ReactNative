import { PrimaryButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { memo } from 'react';

const UploadsDiscontinuedSheet = ({ onDismiss }: { onDismiss: () => void }) => {
  return (
    <View style={styles.innerWrapper}>
      <View style={styles.iconContainer}>
        <FastImage
          source={require('@images/UGCFlow/failed_icon.webp')}
          style={styles.icon}
        />
      </View>
      <StyledText style={styles.title} variant="h2">
        Meme uploads discontinued
      </StyledText>
      <StyledText style={styles.description}>
        {`‘Your Memes’ page will remain available for the next 30 days. If you’d like to download the memes you uploaded to Schmooze, please do so before then.`}
      </StyledText>
      <View style={styles.buttonWrapper}>
        <PrimaryButton label="Agree & continue" onPress={onDismiss} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  buttonWrapper: {
    marginTop: dimensions[10],
    width: '100%',
  },
  description: {
    color: colors.typography.onyx,
    lineHeight: 22,
    textAlign: 'center',
  },
  icon: {
    height: 66,
    width: 66,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: dimensions[6],
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
  title: {
    marginBottom: dimensions[4],
    textAlign: 'center',
  },
});

export default memo(UploadsDiscontinuedSheet);
