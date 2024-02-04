import {
  ScreenFrame,
  TopNavIconButton,
  CrossIcon,
  OutlinedText,
  StyledText,
  DashedLine,
  BottomSheetProvider,
  BottomSheet,
  BottomSheetRef,
  Show,
  IconButton,
  PlusIcon,
  BaseButton,
} from '@components';

import { colors, dimensions } from '@foundation';
import { useAuth, useInviteCrushMutation, useUserDetailsQuery } from '@hooks';
import { AppsFlyerCampaignEnum, ContactsManager } from '@managers';
import { Logger } from '@utils';
import Constants from 'expo-constants';
import { Contact } from 'expo-contacts';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView } from 'react-native';

import {
  View,
  Modal,
  Pressable,
  AppState,
  TextInput,
  Keyboard,
} from 'react-native';
import appsFlyer from 'react-native-appsflyer';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { InviteContactsSheetContent, InvitePreviewModal } from './components';
import styles from './styles';
import { Props } from './types';

const TEXT_COLOR = '#5993BA';

const InviteInstructions = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const authToken = useAuth((auth) => auth.token);

  const { mutateAsync } = useInviteCrushMutation({});

  const [isPreviewModalVisible, setIsPreviewModalVisible] = useState(false);

  const contactBottomSheet = useRef<BottomSheetRef>(null);

  const [isContactsEnabled, setIsContactsEnabled] = useState(false);
  const [isContactPrompted, setIsContactPrompted] = useState(false);
  const appsFlyerOptions: Record<string, string> =
    Constants.expoConfig?.extra?.appsFlyerOptions;
  const [selectedContact, setSelectedContact] = useState<{
    name: string;
    phoneNumber: string;
  }>();

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const onPressHow = () => {
    // contactBottomSheet.current?.present();
    setIsPreviewModalVisible(true);
  };

  console.log(isContactPrompted, isContactsEnabled);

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
    console.log(contact);
    if (contact)
      setSelectedContact({
        name: contact.firstName ?? contact.name,
        phoneNumber: contact.phoneNumbers
          ? contact.phoneNumbers[0].number ?? ''
          : '',
      });
    contactBottomSheet.current?.dismiss();
  };

  const onRemoveContact = () => {
    setSelectedContact(undefined);
  };

  const onPressAdd = async () => {
    const status = await ContactsManager.requestPermission();
    setIsContactPrompted(true);
    if (status === 'GRANTED') {
      contactBottomSheet.current?.present();
    }
  };

  const onKeyboardDidShow = (e) => {
    // Remove type here if not using TypeScript
    setKeyboardHeight(e.endCoordinates.height);
  };

  const onKeyboardWillHide = () => {
    setKeyboardHeight(0);
  };

  Keyboard.addListener('keyboardWillShow', onKeyboardDidShow);

  Keyboard.addListener('keyboardWillHide', onKeyboardWillHide);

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

  const onPressPhonebook = () => {
    ContactsManager.requestPermission();
  };

  const onPressSubmit = async () => {
    if (!selectedContact) return;
    appsFlyer.generateInviteLink(
      {
        brandDomain: appsFlyerOptions.brandDomain,
        channel: '',
        campaign: AppsFlyerCampaignEnum.CrushInvite,
        customerID: userId?.toString() ?? '0000',
        userParams: {
          phoneNumber: selectedContact?.phoneNumber,
        },
      },
      (link: string) => {
        mutateAsync({
          inviteLink: link,
          name: selectedContact?.name,
          providerMeta: selectedContact?.phoneNumber,
          inviteMessage: '',
        });
      },
      (error) => {
        console.log(error);
      }
    );
  };

  const isButtonDisabled = useMemo(() => {
    if (!selectedContact) return true;
    if (!selectedContact.name || !selectedContact.phoneNumber) return true;
    return false;
  }, [selectedContact]);

  const onGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  return (
    <BottomSheetProvider>
      <ScreenFrame>
        <ScrollView
          bounces={false}
          contentContainerStyle={{
            flex: 1,
          }}
          style={[
            styles.wrapper,
            {
              paddingTop: Math.max(top, 48),
            },
          ]}
        >
          <View style={styles.header}>
            <TopNavIconButton
              icon={<CrossIcon color={colors.steelBlue} size={dimensions[5]} />}
              onPress={onGoBack}
            />
            <OutlinedText>Invite your crush</OutlinedText>
          </View>
          <PaddedWrapper>
            <View
              style={{
                borderRadius: 20,
                backgroundColor: colors.blueL5,
                padding: 16,
                marginTop: 20,
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  marginVertical: 12,
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <FastImage
                  source={require('@images/invite-crush/how-it-works.webp')}
                  style={{
                    height: 20,
                    width: 20,
                  }}
                />
                <StyledText>How it works</StyledText>
              </View>
              <InstructionTile
                image={require('@images/invite-crush/send-message-crush.webp')}
                title={`Send an anonymous invite through Schmooze`}
              />
              <DottedLine />
              <InstructionTile
                image={require('@images/invite-crush/crush-joins.webp')}
                title={`Crush accepts and joins schmooze`}
              />
              <DottedLine />
              <InstructionTile
                image={require('@images/invite-crush/meme-compatible.webp')}
                title={`You are compatible based on meme swipes`}
              />
              <DottedLine />
              <InstructionTile
                image={require('@images/invite-crush/schmooze-crush.webp')}
                title={`You can schmooze your crush`}
              />
            </View>
          </PaddedWrapper>
          <View
            style={[
              styles.inputWrapper,
              { bottom: keyboardHeight === 0 ? 0 : keyboardHeight - 40 },
            ]}
          >
            <StyledText>💌 Add details to send the invite</StyledText>
            <StyledText
              variant="b2-m"
              style={{
                color: colors.onyx,
              }}
            >
              Message is sent through our official WhatsApp account, without
              mentioning your details
            </StyledText>
            <View
              style={{
                flexDirection: 'row',
                gap: 8,
                alignItems: 'center',
              }}
            >
              <FastImage
                source={require('@images/invite-crush/call.webp')}
                style={{
                  height: 12,
                  width: 12,
                }}
              />
              <StyledText>Phone number</StyledText>
            </View>
            <Show
              when={
                !isContactPrompted || (isContactPrompted && isContactsEnabled)
              }
            >
              <Pressable style={styles.addContactWrapper} onPress={onPressAdd}>
                <Show when={!selectedContact}>
                  <IconButton
                    icon={<PlusIcon color={colors.white} size={20} />}
                  />
                </Show>
                <StyledText
                  style={{
                    color: TEXT_COLOR,
                  }}
                >
                  {selectedContact
                    ? `${selectedContact.name} (${selectedContact.phoneNumber})`
                    : `Add your crush's contact`}
                </StyledText>
                <View style={{ flex: 1 }} />
                <Show when={!!selectedContact}>
                  <Pressable
                    style={styles.crossWrapper}
                    onPress={onRemoveContact}
                  >
                    <CrossIcon color={colors.neumLimeGreen} size={12} />
                  </Pressable>
                </Show>
              </Pressable>
            </Show>
            <Show when={isContactPrompted ? !isContactsEnabled : false}>
              <>
                <View style={styles.phoneWrapper}>
                  <StyledText variant="b1">+91</StyledText>
                  <TextInput
                    keyboardType="phone-pad"
                    style={styles.phoneInputWrapper}
                    textContentType="telephoneNumber"
                    value={selectedContact?.phoneNumber}
                    onChangeText={onChangeNumber}
                  />
                  <Pressable onPress={onPressPhonebook}>
                    <FastImage
                      source={require('@images/invite-crush/phonebook.webp')}
                      style={{
                        height: 20,
                        width: 20,
                      }}
                    />
                  </Pressable>
                </View>
                <StyledText
                  variant="b2-m"
                  style={{
                    color: colors.vampireBlack,
                  }}
                >
                  Your crush name
                </StyledText>
                <View style={styles.nameWrapper}>
                  <TextInput
                    placeholder="Their name"
                    placeholderTextColor={colors.silverStoneGray}
                    style={styles.nameInputWrapper}
                    onChangeText={onChangeName}
                  />
                </View>
              </>
            </Show>
            <Pressable onPress={onPressHow}>
              <StyledText
                variant="b2-m"
                style={{
                  color: colors.onyx,
                  marginBottom: 12,
                  marginTop: 12,
                }}
              >
                How is the invite sent
              </StyledText>
            </Pressable>
            <BaseButton
              isDisabled={isButtonDisabled}
              label="Submit"
              size="lg"
              onPress={onPressSubmit}
            />
          </View>
        </ScrollView>
        <Modal transparent animationType="fade" visible={isPreviewModalVisible}>
          <InvitePreviewModal onPress={() => setIsPreviewModalVisible(false)} />
        </Modal>
        <BottomSheet ref={contactBottomSheet} snapPoints={['90%']}>
          <InviteContactsSheetContent onSelect={onSelectContact} />
        </BottomSheet>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

const InstructionTile = ({ title, image }) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: 12,
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <FastImage
        resizeMode="contain"
        source={image}
        style={{
          width: 32,
          height: 32,
        }}
      />
      <StyledText
        variant="b2-m"
        style={{
          flex: 1,
          color: colors.onyxBlue,
        }}
      >
        {title}
      </StyledText>
    </View>
  );
};

const DottedLine = () => {
  return (
    <View
      style={{
        height: 20,

        width: 32,
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <DashedLine
        axis="vertical"
        dashColor={colors.dividerColor}
        dashGap={2}
        dashLength={5}
        dashStyle={{
          borderRadius: 1.2,
        }}
        style={{
          flex: 1,
        }}
      />
    </View>
  );
};

const PaddedWrapper = ({ children }: { children: JSX.Element }) => {
  return <View style={{ paddingHorizontal: dimensions[5] }}>{children}</View>;
};

export default InviteInstructions;
