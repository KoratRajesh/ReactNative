import { BaseButton, OutlinedText, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useAppAssets } from '@hooks';
import AnimatedLottieView from 'lottie-react-native';
import { Dimensions, Linking, Platform, View, StyleSheet } from 'react-native';

const ForceUpdateBottomSheetContent = ({ header, moreText }) => {
  const { data: metaLinks } = useAppAssets({
    select: (data) => data.meta,
  });
  const openStore = () => {
    Linking.openURL(
      Platform.OS === 'ios'
        ? metaLinks?.appStores.apple ?? ''
        : metaLinks?.appStores.google ?? ''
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

export default ForceUpdateBottomSheetContent;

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
