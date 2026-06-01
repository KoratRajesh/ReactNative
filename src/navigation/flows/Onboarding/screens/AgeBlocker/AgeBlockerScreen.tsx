import { View } from 'react-native';
import { useEffect, useRef } from 'react';
import { useAppAssets } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { dimensions } from '@foundation';
import {
  BaseButton,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  CallIcon,
  LinkText,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';

import styles from './styles';
import { Props } from './types';
import { BlockerEmailSheet } from './components';
// import { Header } from './components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';

const AgeBlocker = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  // const [emailText, setEmailText] = useState(
  //   'Share your email ID with us and we will send you a birthday wish and welcome you back on'
  // );
  // const [isEmailSaved, setIsEmailSaved] = useState(false);

  // const { mutateAsync: saveEmailInServer } = useUnderageSaveEmailPostLogin({
  //   onSuccess: () => {
  //     setEmailText(
  //       'Thank you for sharing your email, we will send you a birthday wish and welcome you back on'
  //     );
  //     setIsEmailSaved(true);
  //   },
  // });

  // const [email, setEmail] = useState('');
  // const { data: userLoginMethod = '' } = useUserDetailsQuery({
  //   select: (data) => data.userLoginMethod,
  // });

  // const isUnderageFlowActive = route.params.isUnderageFlowActive;

  // const isEmailMatch = useCallback((email: string) => {
  //   const emailRegex = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z|a-z]{2,}\b/gi;
  //   return emailRegex.test(email);
  // }, []);

  // const hasLoggedInViaEmail = useMemo(() => {
  //   return isEmailMatch(userLoginMethod);
  // }, [isEmailMatch, userLoginMethod]);

  const onSaveEmail = () => {};
  // const isUnderageFlowActive = route.params.isUnderageFlowActive;
  // const eighteenthBirthday = useMemo(() => {
  //   const birthDate = new Date(route.params.dobTs ?? Date.now());
  //   const futureDate = new Date(birthDate);
  //   futureDate.setFullYear(birthDate.getFullYear() + 18);

  //   const day = String(futureDate.getDate()).padStart(2, '0');
  //   const month = String(futureDate.getMonth() + 1).padStart(2, '0'); // Months are 0-based
  //   const year = futureDate.getFullYear();

  //   return `${day}/${month}/${year}`;
  // }, [route.params.dobTs]);

  const { data: ageBlocker } = useAppAssets({
    select: (data) => data.other['underage-blocker'],
  });

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UnderageFlow,
      eventName: 'Appeared blocker',
    });
  }, []);

  const onTapChatWithUs = () => {
    navigation.navigate('SchmoozeSupportScreen');
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <View style={wrapperStyle}>
          <View style={styles.header}>
            <View style={styles.headingWrapper}>
              <OutlinedText variant="h2-pro">SCHMOOZE</OutlinedText>
            </View>
          </View>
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
                <StyledText style={styles.helperText} variant="b1-m">
                  {`Regulations don’t allow dating for users who are under 18, and you have previously created an under 18 account. `}
                </StyledText>
              </View>
            </View>
            <LinkText
              style={styles.tncText}
              url={'https://terms-of-use.schmooze.tech/'}
              variant="b1-m"
            >
              Terms of Use
            </LinkText>
          </View>
          <View style={styles.over18InfoWrapper}>
            <StyledText style={styles.chatWithUsInfo} variant="b1-m">
              If you are over 18, you can share a govt. issued ID card as DOB
              proof
            </StyledText>
            <View style={styles.chatWithUsButton}>
              <BaseButton
                icon={<CallIcon />}
                label="Chat with us"
                size="sm"
                variant="outline"
                onPress={onTapChatWithUs}
              />
            </View>
          </View>
        </View>
        <BottomSheet ref={bottomSheetRef}>
          <BlockerEmailSheet email={email} onSave={onSaveEmail} />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default AgeBlocker;
