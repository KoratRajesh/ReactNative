import { ActivityIndicator, View } from 'react-native';
import {
  BottomSheetRef,
  SearchBar,
  SearchBarRef,
  Show,
  StyledText,
} from '@components';
import {
  RefObject,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import * as Contacts from 'expo-contacts';
import styles from './styles';
import { ShareContactsCard } from './components/ShareContactsCard';
import { ContactTile } from './components';
import { dimensions } from '@foundation';
import { FlatList } from 'react-native-gesture-handler';
import { MemeSheetContext } from './providers/ShareProvider';
type IProps = {
  onPressSearch: () => void;
  chatDataLength: number | undefined;
  contactSearchRef: RefObject<BottomSheetRef>;
};
const ContactsSection = ({
  onPressSearch,
  chatDataLength,
  contactSearchRef,
}: IProps) => {
  const searchBarRef = useRef<SearchBarRef>(null);
  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
    onPressSearch();
  };
  const PAGE_SIZE = 20;
  const [permissionStatus, setPermissionStatus] =
    useState<Contacts.PermissionStatus>();
  const [contacts, setContacts] = useState<Contacts.Contact[]>([]);
  const { selectedContacts, setSelectedContacts } =
    useContext(MemeSheetContext);
  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(true);

  const renderItem = ({ item }) => {
    const number = item.phoneNumbers;
    const phoneNo = number && number[0];
    const name = item.name
      ? item.name.length > 30
        ? item.name.split(' ')[0]
        : item.name
      : '';
    return (
      <ContactTile
        image={item.image ? item.image.uri : ''}
        imageAvailable={!!item.imageAvailable}
        name={name}
        phoneNumber={phoneNo?.number ?? ''}
        isSelected={
          selectedContacts.filter((contact) => item.id === contact.id).length >
          0
        }
        onPress={() => {
          toggleSelection(item);
        }}
      />
    );
  };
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
            Contacts.Fields.Image,
          ],
          sort: 'firstName',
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

  const toggleSelection = useCallback(
    (selectedContact) => {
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
    },
    [selectedContacts, setSelectedContacts]
  );
  const showContactsCondition = () => {
    const hasNoChats = chatDataLength == 0;
    if (permissionStatus !== 'granted') {
      return false;
    } else {
      if (hasNoChats) {
        return true;
      } else {
        return false;
      }
    }
  };
  return (
    <Show
      fallback={<ShareContactsCard contactSearchRef={contactSearchRef} />}
      when={showContactsCondition()}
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
            ListFooterComponent={<ActivityIndicator size="small" />}
            data={contacts}
            keyExtractor={(_, index) => index.toString()}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            onEndReached={loadMoreContacts}
            onEndReachedThreshold={0.1}
          />
        </View>
      </View>
    </Show>
  );
};

export default ContactsSection;
