import { View } from 'react-native';

import {
  BackIcon,
  BottomSheet,
  BottomSheetRef,
  IconButton,
  SearchBar,
  StyledText,
} from '@components';

import { Image } from 'expo-image';
import { forwardRef, useState } from 'react';
import { ContactShareProps } from './types';
import styles from './styles';
import { useContactSearchQuery } from '@hooks';
import { FlashList } from '@shopify/flash-list';
import { ContactTile } from '../components';
import { dimensions } from '@foundation';
import { Contact } from 'expo-contacts';
const ShareToContactsBottomSheet = forwardRef<
  BottomSheetRef,
  ContactShareProps
>((props: ContactShareProps, ref) => {
  return (
    <BottomSheet ref={ref}>
      <BottomSheetContent onPressBack={props.onPressBack} />
    </BottomSheet>
  );
});

const BottomSheetContent = ({ onPressBack }: ContactShareProps) => {
  const [searchText, setSearchText] = useState('');

  const { data } = useContactSearchQuery({ searchTerm: searchText });

  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([]);

  const toggleSelection = (selectedContact) => {
    console.log(selectedContact.id);
    if (selectedContact) {
      const isSelected = selectedContacts.some(
        (contact) => contact.id === selectedContact.id
      );

      if (isSelected) {
        setSelectedContacts((prevState) =>
          prevState.filter((contact) => contact.id !== selectedContact.id)
        );
      } else {
        console.log('add');
        setSelectedContacts((prevState) => [...prevState, selectedContact]);
        console.log(selectedContacts);
      }
    }
  };

  if (!data) {
    return <View />;
  }
  return (
    <View style={styles.wrapper}>
      <View style={styles.navBar}>
        <IconButton icon={<BackIcon />} size="md" onPress={onPressBack} />
        <Image
          source={require('@assets/images/share-modal/text-square.png')}
          style={styles.iMessageImage}
        />
        <StyledText variant="h4">Share via imessage</StyledText>
      </View>
      <SearchBar autoFocus onChangeText={setSearchText} />
      <FlashList
        //  ItemSeparatorComponent={Divider}
        data={data}
        estimatedItemSize={dimensions[16]}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => {
          let phoneNo = '';
          const phoneNumbers = item.phoneNumbers;
          if (phoneNumbers) {
            phoneNo = phoneNumbers[0].number ?? '';
          }
          return (
            <ContactTile
              name={item.firstName ?? ''}
              phoneNumber={phoneNo}
              isSelected={
                selectedContacts.filter((contact) => item.id === contact.id)
                  .length > 0
              }
              onPress={() => {
                toggleSelection(item);
              }}
            />
          );
        }}
      />
    </View>
  );
};

export default ShareToContactsBottomSheet;
