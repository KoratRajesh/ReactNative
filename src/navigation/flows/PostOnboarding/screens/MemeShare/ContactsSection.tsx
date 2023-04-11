import { View } from 'react-native';

import { SearchBar, SearchBarRef, Show, StyledText } from '@components';
import { useEffect, useRef, useState } from 'react';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import * as Contacts from 'expo-contacts';
import styles from './styles';
import { ShareContactsCard } from './components/ShareContactsCard';
import { ContactTile } from './components';
import { dimensions } from '@foundation';
import { useChatListQuery, useRecentShareListQuery } from '@hooks';
import { FlatList } from 'react-native-gesture-handler';
const ContactsSection = ({ onPressSearch }) => {
  const searchBarRef = useRef<SearchBarRef>(null);

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };

  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
    onPressSearch();
  };

  const PAGE_SIZE = 10;

  const [permissionStatus, setPermissionStatus] =
    useState<Contacts.PermissionStatus>();

  const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<Contacts.Contact[]>(
    []
  );

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(true);

  const { data } = useRecentShareListQuery({});

  const { data: chatList } = useChatListQuery({
    chatListType: 'both',
    chatRoomType: 'both',
  });

  useEffect(() => {
    (async () => {
      const { status } = await Contacts.getPermissionsAsync();
      setPermissionStatus(status);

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
          ],
        });
        if (data.length > 0) {
          setContacts((prevState) => [...prevState, ...data]);
        } else {
          setHasNextPage(false);
        }
      }
      setLoading(false);
    })();
  }, [pageNumber]);

  const loadMoreContacts = () => {
    if (!loading && hasNextPage) {
      setPageNumber((prevState) => prevState + 1);
    }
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
        console.log(selectedContact);
        setSelectedContacts((prevState) => [...prevState, selectedContact]);
        console.log({ selectedContacts });
      }
    }
  };
  return (
    <Show
      fallback={<ShareContactsCard />}
      when={
        permissionStatus === Contacts.PermissionStatus.GRANTED &&
        data?.length != 0 &&
        chatList?.length != 0
      }
    >
      <View style={styles.contactWrapper}>
        <StyledText variant="h4">Contacts</StyledText>
        <View style={{ marginTop: dimensions[4], marginBottom: dimensions[5] }}>
          <SearchBar
            ref={searchBarRef}
            placeholder="Search"
            onBlur={blurHandler}
            onFocus={focusHandler}
          />
        </View>
        <View style={{ height: '80%' }}>
          <FlatList
            data={contacts}
            keyExtractor={(_, item) => item.toString()}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const number = item.phoneNumbers;
              const phoneNo = number && number[0];
              return (
                <ContactTile
                  name={item.firstName ?? ''}
                  phoneNumber={phoneNo?.number ?? ''}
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
            onEndReached={loadMoreContacts}
            onEndReachedThreshold={0.1}
            //estimatedItemSize={72}
          />
        </View>
      </View>
    </Show>
  );
};

export default ContactsSection;
