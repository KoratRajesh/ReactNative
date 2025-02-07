import * as Haptics from 'expo-haptics';

import {
  AnalyticsManager,
  AppsFlyerCampaignEnum,
  ContactsManager,
  EventEnum,
} from '@managers';
import { AppState, Keyboard, Modal, Platform, View } from 'react-native';
import {
  BaseButton,
  BottomSheet,
  BottomSheetProvider,
  BottomSheetRef,
  LoadingModal,
  ScreenFrame,
} from '@components';
import {
  Header,
  InviteContactsSheetContent,
  InviteCrushStepsCard,
  InviteInput,
} from './components';
import {
  useAuth,
  useCrushListQuery,
  useInviteCrushMutation,
  useUserDetailsQuery,
} from '@hooks';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Contact } from 'expo-contacts';
import { KeyboardAdjustableFrame } from '../../../ChatMessages/components';
import { Logger } from '@utils';
import { Props } from './types';
import { ScrollView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { colors } from '@foundation';
import styles from './styles';

const notifMap = {
  ALREADY_INVITED: "You've already invited this person",
};

const InviteInstructions = ({ navigation }: Props) => {
  const authToken = useAuth((auth) => auth.token);
  const { refetch: crushDataRefetch } = useCrushListQuery();

  const { mutateAsync } = useInviteCrushMutation({
    onMutate: () => setIsLoading(true),
    onError: () => {
      setIsLoading(false);
      Toast.show({
        text1: 'Failed to send invite. Please try again later.',
        type: 'warningToast',
        bottomOffset: 64,
      });
    },
    onSuccess: (data) => {
      setIsLoading(false);
      if (data.message) {
        Toast.show({
          type: 'infoToast',
          props: {
            bgColor: colors.common.black,
            text1: notifMap[data.message] || data.message,
          },
          bottomOffset: 128,
          position: 'bottom',
          visibilityTime: 2000,
        });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        return;
      }
      crushDataRefetch();
      setTimeout(() => {
        const routes = navigation.getState().routes.map((r) => r.name);
        const hasCrushlist = routes.includes('CrushList');
        if (hasCrushlist) {
          navigation.navigate('CrushList');
        } else {
          navigation.replace('CrushList');
        }
      }, 10);
    },
  });

  const contactBottomSheet = useRef<BottomSheetRef>(null);

  const [isContactsEnabled, setIsContactsEnabled] = useState(false);
  const [isContactPrompted, setIsContactPrompted] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [optionalMessage, setOptionalMessage] = useState('');
  const [selectedContact, setSelectedContact] = useState<{
    name: string;
    phoneNumber: string;
  }>();

  const { data: obfuscatedReferrerId } = useUserDetailsQuery({
    select: (data) => data.obfuscatedReferrerId,
  });

  useEffect(() => {
    ContactsManager.getPermissionStatus().then((status) => {
      if (status === 'NOT_PROMPTED') {
        setIsContactPrompted(false);
      } else {
        setIsContactPrompted(true);
      }
    });
    const updateContactsPreference = async () => {
      try {
        const status = await ContactsManager.getPermissionStatus();
        setIsContactsEnabled(status === 'GRANTED');
      } catch (error) {
        Logger.error({ error });
      }
    };

    updateContactsPreference();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        updateContactsPreference();
      }
    });

    return subscription.remove;
  }, [authToken]);

  const onSelectContact = (contact: Contact) => {
    const contactToAdd = {
      name: contact.firstName ?? contact.name,
      phoneNumber: contact.phoneNumbers
        ? contact.phoneNumbers[0].number ?? ''
        : '',
    };
    if (contact) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.InviteYourCrushScreen,
        eventName: 'Select contact',
        properties: {
          contact: contactToAdd,
        },
      });
      setSelectedContact(contactToAdd);
    }
    contactBottomSheet.current?.dismiss();
  };

  const onRemoveContact = () => {
    setSelectedContact(undefined);
  };

  const onPressAdd = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.InviteYourCrushScreen,
      eventName: 'Add contact',
    });
    const status = await ContactsManager.requestPermission();
    setIsContactPrompted(true);
    if (status === 'GRANTED') {
      contactBottomSheet.current?.present();
    }
  };

  const removeSpecialCharactersAndNumbers = (string) => {
    const regex = /[`~!@#$%^&*()_|+\-=?;:'", .<>{}[\]\\/]/gi;
    if (regex.test(string)) {
      // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    return string.replace(regex, '');
  };

  const onChangeNumber = (number: string) => {
    const cleanedNumber = removeSpecialCharactersAndNumbers(number).replace(
      / /g,
      ''
    );

    let finalNumber = '';

    const regex = /[`~!@#$%^&*()_|+\-=?;:'", .<>{}[\]\\/]/gi;
    if (regex.test(number) && number.length > 10)
      finalNumber = cleanedNumber.slice(-10);
    else finalNumber = cleanedNumber.substring(0, 10);
    setSelectedContact((prev) => {
      if (prev)
        return {
          ...prev,
          phoneNumber: finalNumber,
        };
      else
        return {
          phoneNumber: finalNumber,
          name: '',
        };
    });
  };
  const onChangeName = (name: string) => {
    setSelectedContact((prev) => {
      if (prev)
        return {
          ...prev,
          name,
        };
      else
        return {
          name,
          phoneNumber: '',
        };
    });
  };

  const onPressSubmit = useCallback(async () => {
    if (!selectedContact) return;
    setIsLoading(true);
    const inviteLink = AnalyticsManager.generateAdjustInviteLink(
      `rid_${obfuscatedReferrerId}`,
      AppsFlyerCampaignEnum.CrushInvite
    );
    mutateAsync({
      inviteLink,
      name: selectedContact?.name,
      providerMeta: selectedContact?.phoneNumber,
      inviteMessage: optionalMessage,
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.InviteYourCrushScreen,
      eventName: 'Submit button',
      properties: { contact: selectedContact, message: optionalMessage },
    });
    // appsFlyer.generateInviteLink(
    //   {
    //     brandDomain: appsFlyerOptions.brandDomain,
    //     channel: '',
    //     campaign: AppsFlyerCampaignEnum.CrushInvite,
    //     customerID: userId?.toString() ?? '0000',
    //     userParams: {
    //       invitee_phone_number: selectedContact?.phoneNumber,
    //     },
    //   },
    //   (link: string) => {
    //     mutateAsync({
    //       inviteLink: link,
    //       name: selectedContact?.name,
    //       providerMeta: selectedContact?.phoneNumber,
    //       inviteMessage: optionalMessage,
    //     });
    //     AnalyticsManager.logEvent({
    //       eventType: EventEnum.InviteYourCrushScreen,
    //       eventName: 'Submit button',
    //       properties: { contact: selectedContact, message: optionalMessage },
    //     });
    //   },
    //   (error) => {
    //     console.log(error);
    //   }
    // );
  }, [mutateAsync, obfuscatedReferrerId, optionalMessage, selectedContact]);

  const isButtonDisabled = useMemo(() => {
    if (!selectedContact) return true;

    if (!selectedContact.name || selectedContact.phoneNumber.length < 10)
      return true;
    return false;
  }, [selectedContact]);

  const onGoBack = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.InviteYourCrushScreen,
      eventName: 'Cross button',
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const scrollRef = useRef<ScrollView>(null);
  const onKeyboardApper = () => {
    setIsKeyboardVisible(true);
  };
  const onKeyboardDismiss = () => {
    setIsKeyboardVisible(false);
  };
  useEffect(() => {
    const subscriptions = [
      Keyboard.addListener('keyboardWillShow', onKeyboardApper),
      Keyboard.addListener('keyboardDidHide', onKeyboardDismiss),
    ];
    return () => subscriptions.forEach((sub) => sub.remove());
  }, []);

  return (
    <BottomSheetProvider>
      <ScreenFrame colors={[colors.common.white, colors.common.white]}>
        <View style={styles.wrapper}>
          <Header navigateToPrevScreen={onGoBack} />
          <KeyboardAdjustableFrame
            extraPadding={Platform.OS === 'ios' ? 0 : undefined}
          >
            <ScrollView
              ref={scrollRef}
              automaticallyAdjustKeyboardInsets
              bounces={false}
              contentContainerStyle={{
                paddingBottom: !isKeyboardVisible ? 64 * 1.5 : 0,
              }}
            >
              <InviteCrushStepsCard />
              <InviteInput
                isContactPrompted={isContactPrompted}
                isContactsEnabled={isContactsEnabled}
                selectedContact={selectedContact}
                onChangeMessage={setOptionalMessage}
                onChangeName={onChangeName}
                onChangeNumber={onChangeNumber}
                onPressAdd={onPressAdd}
                onRemoveContact={onRemoveContact}
              />
            </ScrollView>
          </KeyboardAdjustableFrame>
        </View>
        <SubmitButton
          isButtonDisabled={isButtonDisabled}
          isKeyboardVisible={isKeyboardVisible}
          onPressSubmit={onPressSubmit}
        />
        <BottomSheet ref={contactBottomSheet} snapPoints={['90%']}>
          <InviteContactsSheetContent onSelect={onSelectContact} />
        </BottomSheet>
        <Modal
          statusBarTranslucent
          transparent
          animationType="fade"
          visible={isLoading}
        >
          <LoadingModal />
        </Modal>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};
export default InviteInstructions;

const SubmitButton = ({
  isButtonDisabled,
  onPressSubmit,
}: {
  isButtonDisabled: boolean;
  onPressSubmit: () => void;
  isKeyboardVisible: boolean;
}) => (
  <View
    style={[
      styles.buttonWrapper,
      { position: 'absolute', bottom: 0, left: 0, right: 0 },
    ]}
  >
    <BaseButton
      isDisabled={isButtonDisabled}
      label={'Submit'}
      onPress={onPressSubmit}
    />
  </View>
);
