import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { colors, dimensions } from '@foundation';
import {
  BaseButton,
  BottomSheetProvider,
  HighlightedText,
  LinkText,
  ScreenFrame,
  StyledText,
} from '@components';

import styles from './styles';
import { Props } from './types';
import { Header } from './components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const UnderageBlocker = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  // const [email, setEmail] = useState('');
  // const [number, setNumber] = useState('919878787987');
  // const loginIdentifier = email.length > 0 ? email : number;
  const loginIdentifier = '';

  const ageBlocker =
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/other/underage-blocker.webp';

  const onTapGoToLogin = () => {
    // if (number.length > 0) {
    //   navigation.reset({
    //     index: 1,
    //     routes: [
    //       { name: 'FUE' },
    //       { name: 'PhoneNumber', params: { phoneNumber: `+${number}` } },
    //     ],
    //   });
    // } else if (email.includes('@icloud.com')) {
    //   navigation.replace('PhoneNumber', { openAppleLogin: true });
    // } else if (email.includes('@gmail.com')) {
    //   navigation.replace('PhoneNumber', { openGamilLogin: true });
    // }
  };

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'Login Appeared blocker',
    });
  }, [route.params.email, route.params.userId]);

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={wrapperStyle}>
          <Header />
        </View>
        <View style={styles.wrapper}>
          <View style={styles.cardWrapper}>
            <FastImage
              resizeMode="contain"
              source={{ uri: ageBlocker }}
              style={styles.gif}
            />
            <View style={styles.centerInfo}>
              <View style={styles.infoWrap}>
                <StyledText style={styles.infoTitleText} variant="h3">
                  Looks like you are under 18
                </StyledText>
                <View style={styles.infoText}>
                  <StyledText style={styles.helperText}>
                    {`Regulations don’t allow dating for users who are under 18.`}
                  </StyledText>
                </View>
              </View>
            </View>
            <LinkText
              style={styles.tncText}
              url={'https://terms-of-use.schmooze.tech/'}
              variant="b2-m"
            >
              Terms of Use
            </LinkText>
          </View>
          <View style={styles.over18InfoWrapper}>
            <HighlightedText
              color={colors.primary.blueShadesBlue_4}
              colorVariant="b1-m"
              coloredWords={[loginIdentifier]}
              style={styles.chatWithUsInfo}
              text={`If you are over 18, you can share a govt. issued ID card as DOB proof. Login with ${loginIdentifier} to continue .`}
              variant="b1-m"
            />
            <View style={styles.chatWithUsButton}>
              <BaseButton
                label="Go to login"
                size="sm"
                variant="outline"
                onPress={onTapGoToLogin}
              />
            </View>
          </View>
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default UnderageBlocker;
