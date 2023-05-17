import { BackIcon, IconButton, SearchBar, StyledText } from '@components';
import { Image } from 'expo-image';
import { View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { ContactTile } from '../components';
import { useCallback, useContext, useEffect, useState } from 'react';
import * as Contacts from 'expo-contacts';
import { ContactShareProps } from './types';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { MemeSheetContext } from '../providers/ShareProvider';
import styles from './styles';

const BottomSheetContent = ({ onPressBack }: ContactShareProps) => {
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const [searchText, setSearchText] = useState('');
  const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
  const { selectedContacts, setSelectedContacts } =
    useContext(MemeSheetContext);
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(true);

  const PAGE_SIZE = 20;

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

  const fetchContacts = useCallback(
    async (pageNumber: number) => {
      // pass in the page number as an argument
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
          // if it's the first page, set the contacts to the data directly, otherwise append to the previous state
          if (pageNumber === 0) {
            setContacts(data);
          } else {
            setContacts((prevState) => [...prevState, ...data]);
          }
          setHasNextPage(data.length === PAGE_SIZE); // set hasNextPage based on whether we fetched a full page of data or not
        } else {
          setHasNextPage(false);
        }
      }
      setLoading(false);
    },
    [searchText]
  );

  const loadMoreContacts = () => {
    if (!loading && hasNextPage) {
      setPageNumber((prevState) => prevState + 1);
    }
  };

  useEffect(() => {
    // reset pageNumber to 0 whenever searchText changes
    setPageNumber(0);

    const delayDebounceFn = setTimeout(() => {
      setLoading(true);
      fetchContacts(0); // always fetch the first page initially
    }, 1000);

    return () => clearTimeout(delayDebounceFn);
  }, [searchText, fetchContacts]);
  useEffect(() => {
    if (pageNumber > 1) {
      fetchContacts(pageNumber);
    }
  }, [pageNumber, fetchContacts]);
  return (
    <View style={styles.wrapper}>
      <View style={styles.navBar}>
        <IconButton icon={<BackIcon />} size="md" onPress={onPressBack} />
        <Image
          source={require('@assets/images/meme-swipe-screen/text-square.webp')}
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
        scrollsToTop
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

export default BottomSheetContent;
