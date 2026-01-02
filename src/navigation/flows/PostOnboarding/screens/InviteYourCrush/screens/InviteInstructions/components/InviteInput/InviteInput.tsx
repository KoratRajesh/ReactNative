import FastImage from '@d11/react-native-fast-image';
import { Pressable, TextInput, View } from 'react-native';

import { CrossIcon, IconButton, PlusIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';

import ModalWrapper from '@components/oasis/ModalWrapper';
import { ContactsManager } from '@managers';
import { useState } from 'react';
import InvitePreviewModal from '../InvitePreviewModal';
import TextArea from '../TextArea';
import styles from './styles';
import { Props } from './types';

const InviteInput = ({
  isContactPrompted,
  isContactsEnabled,
  onChangeName,
  onChangeNumber,
  onPressAdd,
  onRemoveContact,
  selectedContact,
  onChangeMessage,
}: Props) => {
  const [isPreviewModalVisible, setIsPreviewModalVisible] = useState(false);
  const onPressPhonebook = () => {
    ContactsManager.requestPermission();
  };

  const onPressHow = () => {
    setIsPreviewModalVisible(true);
  };

  return (
    <View style={styles.inputWrapper}>
      <View style={{ gap: 8 }}>
        <StyledText variant="h4">💌 Add details to send the invite</StyledText>
        <StyledText style={styles.onyxText} variant="b2-m">
          Message is sent through our official schmooze account, without
          mentioning your details
        </StyledText>
      </View>
      <Show
        when={!isContactPrompted || (isContactPrompted && isContactsEnabled)}
      >
        <View style={{ gap: 12 }}>
          <View style={styles.rowWrapper}>
            <FastImage
              source={require('@images/invite-crush/call.webp')}
              style={styles.callIcon}
            />
            <StyledText>Phone number</StyledText>
          </View>
          <Pressable style={styles.addContactWrapper} onPress={onPressAdd}>
            <Show when={!selectedContact}>
              <IconButton
                icon={<PlusIcon color={colors.common.white} size={14} />}
                size="sm"
              />
            </Show>
            <StyledText style={{ color: colors.typography.tDisabled }}>
              {selectedContact
                ? `${selectedContact.name} (${selectedContact.phoneNumber})`
                : `Add your crush's contact`}
            </StyledText>
            <View style={{ flex: 1 }} />
            <Show when={!!selectedContact}>
              <Pressable style={styles.crossWrapper} onPress={onRemoveContact}>
                <CrossIcon color={colors.common.black} size={12} />
              </Pressable>
            </Show>
          </Pressable>
          <InviteSentCommunication onPressHow={onPressHow} />
        </View>
      </Show>

      <Show when={isContactPrompted ? !isContactsEnabled : false}>
        <>
          <View style={{ gap: 12 }}>
            <View style={styles.rowWrapper}>
              <FastImage
                source={require('@images/invite-crush/call.webp')}
                style={styles.callIcon}
              />
              <StyledText variant="b2-m">Phone number</StyledText>
            </View>
            <View style={styles.phoneWrapper}>
              <StyledText style={{ bottom: 2 }} variant="b1">
                +91
              </StyledText>
              <TextInput
                keyboardType="phone-pad"
                placeholder="Enter mobile number"
                style={styles.phoneInputWrapper}
                textContentType="telephoneNumber"
                value={selectedContact?.phoneNumber}
                onChangeText={onChangeNumber}
              />
              <Pressable onPress={onPressPhonebook}>
                <FastImage
                  source={require('@images/invite-crush/phonebook.webp')}
                  style={styles.phoneBook}
                />
              </Pressable>
            </View>
          </View>
          <View style={{ gap: 12 }}>
            <StyledText
              variant="b2-m"
              style={{
                color: colors.typography.vampireBlack,
              }}
            >
              {`Your crush's name`}
            </StyledText>
            <View style={styles.nameWrapper}>
              <TextInput
                maxLength={64}
                placeholder="Their name"
                placeholderTextColor={colors.typography.tDisabled}
                style={styles.nameInputWrapper}
                onChangeText={onChangeName}
              />
            </View>
            <View>
              <InviteSentCommunication onPressHow={onPressHow} />
            </View>
          </View>
        </>
      </Show>
      <MessageContainer
        onChangeMessage={onChangeMessage}
        onPressHow={onPressHow}
      />
      <ModalWrapper
        transparent
        animationType="fade"
        visible={isPreviewModalVisible}
      >
        <InvitePreviewModal onPress={() => setIsPreviewModalVisible(false)} />
      </ModalWrapper>
    </View>
  );
};

export default InviteInput;

const MessageContainer = ({
  onChangeMessage,
  onPressHow,
}: {
  onChangeMessage: (text: string) => void;
  onPressHow: () => void;
}) => {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <FastImage
          source={require('@images/invite-crush/mail-invite.webp')}
          style={{ height: 12, aspectRatio: 1 }}
        />
        <StyledText
          variant="b2-m"
          style={{
            color: colors.typography.vampireBlack,
          }}
        >
          Add your personalized Message{' '}
          <StyledText
            style={{ color: colors.typography.tDisabled }}
            variant="b2-m"
          >
            (optional)
          </StyledText>
        </StyledText>
      </View>
      <TextArea
        autoFocus={false}
        maxLength={180}
        placeholder="Say something nice & be anonymous"
        placeholderTextColor={colors.typography.tDisabled}
        showButton={false}
        onChangeText={onChangeMessage}
        onPress={onPressHow}
      />
    </View>
  );
};

const InviteSentCommunication = ({
  onPressHow,
}: {
  onPressHow: () => void;
}) => {
  return (
    <Pressable style={styles.inviteContainer} onPress={onPressHow}>
      <StyledText
        variant="b2-m"
        style={{
          color: colors.typography.onyx,
        }}
      >
        How is the invite sent
      </StyledText>
      <FastImage
        source={require('@images/invite-crush/question.webp')}
        style={{ height: 12, aspectRatio: 1 }}
      />
    </Pressable>
  );
};
