import { View, TextInput, Pressable, Modal } from 'react-native';
import FastImage from 'react-native-fast-image';

import { CrossIcon, IconButton, PlusIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';

import TextArea from '../TextArea';
import styles from './styles';
import InvitePreviewModal from '../InvitePreviewModal';
import { useState } from 'react';
import { Props } from './types';
import { ContactsManager } from '@managers';

const InviteInput = ({
  isContactPrompted,
  isContactsEnabled,
  onChangeName,
  onChangeNumber,
  onPressAdd,
  onRemoveContact,
}: Props) => {
  const [isPreviewModalVisible, setIsPreviewModalVisible] = useState(false);
  const onPressPhonebook = () => {
    ContactsManager.requestPermission();
  };
  const selectedContact = { name: 'Manan', phoneNumber: '+919328483009' };

  const onPressHow = () => {
    setIsPreviewModalVisible(true);
  };

  return (
    <View style={styles.inputWrapper}>
      <StyledText>💌 Add details to send the invite</StyledText>
      <StyledText style={styles.onyxText} variant="b2-m">
        Message is sent through our official WhatsApp account, without
        mentioning your details
      </StyledText>
      <View style={styles.rowWrapper}>
        <FastImage
          source={require('@images/invite-crush/call.webp')}
          style={styles.callIcon}
        />
        <StyledText>Phone number</StyledText>
      </View>
      <Show
        when={!isContactPrompted || (isContactPrompted && isContactsEnabled)}
      >
        <Pressable style={styles.addContactWrapper} onPress={onPressAdd}>
          <Show when={!selectedContact}>
            <IconButton icon={<PlusIcon color={colors.white} size={20} />} />
          </Show>
          <StyledText style={{ color: colors.disabledContentColor }}>
            {selectedContact
              ? `${selectedContact.name} (${selectedContact.phoneNumber})`
              : `Add your crush's contact`}
          </StyledText>
          <View style={{ flex: 1 }} />
          <Show when={!!selectedContact}>
            <Pressable style={styles.crossWrapper} onPress={onRemoveContact}>
              <CrossIcon color={colors.neumLimeGreen} size={12} />
            </Pressable>
          </Show>
        </Pressable>
      </Show>
      <MessageContainer onChangeName={onChangeName} onPressHow={onPressHow} />
      <Show when={isContactPrompted ? !isContactsEnabled : false}>
        <>
          <View style={styles.phoneWrapper}>
            <StyledText style={{ bottom: 2 }} variant="b1">
              +91
            </StyledText>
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
                style={styles.phoneBook}
              />
            </Pressable>
          </View>
          <View style={{ gap: 12 }}>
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
          </View>
          <MessageContainer
            onChangeName={onChangeName}
            onPressHow={onPressHow}
          />
        </>
      </Show>
      <Modal transparent animationType="fade" visible={isPreviewModalVisible}>
        <InvitePreviewModal onPress={() => setIsPreviewModalVisible(false)} />
      </Modal>
    </View>
  );
};

export default InviteInput;

const MessageContainer = ({ onChangeName, onPressHow }) => {
  return (
    <View style={{ gap: 12 }}>
      <StyledText
        variant="b2-m"
        style={{
          color: colors.vampireBlack,
        }}
      >
        Add your personalized Message{' '}
        <StyledText style={{ color: colors.mediumGray }} variant="b2-m">
          (optional)
        </StyledText>
      </StyledText>
      <TextArea
        autoFocus={false}
        placeholder="Their name"
        placeholderTextColor={colors.silverStoneGray}
        showButton={false}
        onChangeText={onChangeName}
        onPress={onPressHow}
      />
    </View>
  );
};
