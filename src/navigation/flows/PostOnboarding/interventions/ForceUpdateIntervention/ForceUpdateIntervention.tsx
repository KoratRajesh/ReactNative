import { BaseButton, OutlinedText, StyledText } from '@components';
import { Dimensions, Linking, Platform, StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';

import AnimatedLottieView from 'lottie-react-native';
import React from 'react';

const ForceUpdateBottomSheetContent = ({ header, moreText }) => {
  const openStore = () => {
    Linking.openURL(
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/in/app/schmooze-meme-match-date/id1551217274'
        : 'https://play.google.com/store/apps/details?id=com.schmoozeapps.schmooze&hl=en_IN'
    );
  };

  return (
    <View style={styles.wrapper}>
      <OutlinedText variant="h2-pro">Update Now!</OutlinedText>
      <AnimatedLottieView
        autoPlay
        cacheComposition={false}
        source={require('@assets/lottie/common/force-update.json')}
        style={styles.lottie}
      />
      <StyledText variant="h4">{header}</StyledText>
      <StyledText style={styles.bodyText} variant="b2-m">
        {moreText}
      </StyledText>
      <View style={styles.buttonWrapper}>
        <BaseButton label={'Update Schmooze'} size="lg" onPress={openStore} />
      </View>
    </View>
  );
};

export default React.memo(ForceUpdateBottomSheetContent);

const styles = StyleSheet.create({
  bodyText: { color: colors.typography.onyx, textAlign: 'center' },
  buttonWrapper: {
    marginTop: dimensions[4],
    width: Dimensions.get('screen').width - 40,
  },
  lottie: {
    height: 200,
    width: 200,
  },
  wrapper: {
    alignItems: 'center',

    flexDirection: 'column',
    flex: 1,
    gap: dimensions[3],
    justifyContent: 'center',
    padding: dimensions[4],
    width: '100%',
  },
});
