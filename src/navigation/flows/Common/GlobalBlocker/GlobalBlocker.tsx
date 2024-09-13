import { useMemo } from 'react';
import { Linking, Pressable, ViewStyle } from 'react-native';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { InfoIcon, OutlinedText, ScreenFrame, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import { useAppAssets } from '@hooks';

const GlobalBlocker = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const { data: otherAssets } = useAppAssets({ select: (data) => data.other });
  const { data: metaUris } = useAppAssets({ select: (data) => data.meta });

  const tncUri = useMemo(() => {
    const fallback = 'https://terms-of-use.schmooze.tech/';
    if (!metaUris) return fallback;
    return metaUris['tnc'];
  }, [metaUris]);

  const onPressTermsOfUse = async () => {
    await Linking.openURL(tncUri ?? '');
  };

  const uri = useMemo(() => {
    const fallback =
      'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/app-blocker-logo.webp';
    if (!otherAssets) return fallback;
    return otherAssets['app-blocker-logo'];
  }, [otherAssets]);

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.topText}>
          <OutlinedText>SCHMOOZE</OutlinedText>
        </View>
        <View style={styles.innerWrapper}>
          <View style={styles.cardWrapper}>
            <FastImage
              resizeMode="contain"
              source={{ uri: uri }}
              style={styles.cardTopImage}
            />
            <View style={styles.textWrapper}>
              <StyledText style={styles.textCenter} variant="h3">
                You have been banned from using Schmooze
              </StyledText>
              <StyledText
                style={[styles.textCenter, styles.textOnyx]}
                variant="b1-m"
              >
                It is important to us that Schmooze is a fun, safe, and real
                space for everyone. Unfortunately, we found that you violated
                our{' '}
                <Pressable onPress={onPressTermsOfUse}>
                  <StyledText style={{ color: colors.primary.yaleBlue }}>
                    Terms of Use
                  </StyledText>
                </Pressable>{' '}
                and so we have made the decision to remove you from the Schmooze
                Platform. You will no longer be able to access your Schmooze
                profile or create new profiles in the future.
              </StyledText>
            </View>
          </View>
        </View>
      </View>
      <View style={styles.bottomContainer}>
        <View style={styles.infoIcon}>
          <InfoIcon color={colors.typography.onyx} size={16} />
        </View>
        <StyledText style={styles.textOnyx} variant="c1-m">
          Please note that if you are subscribed to any Premium services through
          the App Store or Google Play Store, you will need to cancel your
          subscription to avoid being charged.
        </StyledText>
      </View>
    </ScreenFrame>
  );
};

export default GlobalBlocker;
