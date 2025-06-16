import {
  InfoIcon,
  LinkText,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { View } from 'react-native';
import { ViewStyle } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const GlobalBlocker = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const tncUri = 'https://terms-of-use.schmooze.tech/';

  const uri =
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/app-blocker-logo.webp';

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
                <LinkText
                  style={{ color: colors.primary.yaleBlue }}
                  url={tncUri}
                  variant="b1-m"
                >
                  Terms of use{' '}
                </LinkText>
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
