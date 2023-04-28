import { RefObject, useContext, useEffect, useState } from 'react';
import { View } from 'react-native';
import {
  BackIcon,
  BottomSheet,
  BottomSheetRef,
  IconButton,
  SearchBar,
  StyledText,
} from '@components';
import * as Contacts from 'expo-contacts';
import { Image } from 'expo-image';
import { ContactShareProps } from './types';
import styles from './styles';
import { ContactTile } from '../components';
import { FlatList } from 'react-native-gesture-handler';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { FooterComponent } from '../components/FooterComponent';
import { MemeSheetContext } from '../providers/ShareProvider';
import { useBottomSheetBackHandler } from '@hooks';
const ShareToContactsBottomSheet = ({ onPressBack }: ContactShareProps) => {
  const { selectedContacts, selectedChatrooms, contactSearchRef } =
    useContext(MemeSheetContext);
  const ref = contactSearchRef as RefObject<BottomSheetRef>;
  const handleSheetPositionChange = useBottomSheetBackHandler(ref);
  return (
    <BottomSheet
      ref={ref}
      opacity={0.8}
      snapPoints={['70%', '100%']}
      footerComponent={
        selectedContacts.length > 0 || selectedChatrooms.length > 0
          ? (props) => <FooterComponent {...props} />
          : () => <View />
      }
      onChange={handleSheetPositionChange}
    >
      <BottomSheetContent onPressBack={onPressBack} />
    </BottomSheet>
  );
};

const BottomSheetContent = ({ onPressBack }: ContactShareProps) => {
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const [searchText, setSearchText] = useState('');
  const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
  const { selectedContacts, setSelectedContacts } =
    useContext(MemeSheetContext);
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(true);

  const PAGE_SIZE = 10;

  const loadMoreContacts = () => {
    if (!loading && hasNextPage) {
      setPageNumber((prevState) => prevState + 1);
    }
  };

  // const { data } = useContactSearchQuery({ searchTerm: searchText });

  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
    // onPressSearch();
  };

  const toggleSelection = (selectedContact) => {
    if (selectedContact) {
      const isSelected = selectedContacts.some(
        (contact) => contact.id === selectedContact.id
      );

      if (isSelected) {
        setSelectedContacts((prevState) =>
          prevState.filter((contact) => contact.id !== selectedContact.id)
        );
      } else {
        setSelectedContacts((prevState) => [...prevState, selectedContact]);
      }
    }
  };

  useEffect(() => {
    const fetchContacts = async () => {
      const { status } = await Contacts.getPermissionsAsync();

      if (status === Contacts.PermissionStatus.GRANTED) {
        const { data } = await Contacts.getContactsAsync({
          pageSize: PAGE_SIZE,
          pageOffset: pageNumber * PAGE_SIZE,
          fields: [
            Contacts.Fields.Name,
            Contacts.Fields.FirstName,
            Contacts.Fields.LastName,
            Contacts.Fields.ID,
            Contacts.Fields.PhoneNumbers,
            Contacts.Fields.Image,
          ],
          sort: 'firstName',
          ...(searchText ? { name: searchText } : {}),
        });
        if (data.length > 0) {
          setContacts((prevState) => [...prevState, ...data]);
        } else {
          setContacts([]);
          setHasNextPage(false);
        }
      }
      setLoading(false);
    };
    const delayDebounceFn = setTimeout(() => {
      setLoading(true);
      setPageNumber(0);
      setContacts([]);
      fetchContacts();
    }, 1000);

    return () => clearTimeout(delayDebounceFn);
  }, [searchText, pageNumber]);

  console.log({ length: contacts.length, pageNumber });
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
      <View style={styles.searchContainer}>
        <SearchBar
          autoFocus
          onBlur={blurHandler}
          onChangeText={setSearchText}
          onFocus={focusHandler}
        />
      </View>
      <FlatList
        data={contacts}
        keyExtractor={(_, i) => i.toString()}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <StyledText style={{ textAlign: 'center' }} variant="h4">
            {!hasNextPage && !loading
              ? `No Contacts Found with the name ${searchText}🙁`
              : `Fetching Contacts...`}
          </StyledText>
        }
        renderItem={({ item }) => {
          let phoneNo = '';
          const name = item.name
            ? item.name.length > 30
              ? item.name.split(' ')[0]
              : item.name
            : '';
          const phoneNumbers = item.phoneNumbers;
          if (phoneNumbers) {
            phoneNo = phoneNumbers[0].number ?? '';
          }
          return (
            <ContactTile
              image={item.image ? item.image.uri : ''}
              imageAvailable={!!item.imageAvailable}
              name={name}
              phoneNumber={phoneNo}
              isSelected={selectedContacts.some(
                (contact) => item.id === contact.id
              )}
              onPress={() => {
                toggleSelection(item);
              }}
            />
          );
        }}
        onEndReached={loadMoreContacts}
        onEndReachedThreshold={0.1}
      />
    </View>
  );
};

export default ShareToContactsBottomSheet;
