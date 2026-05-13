import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import { View } from 'react-native';
// import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

// import SelectablePersonTile from '../SelectablePersonTile';

import { SearchBar, Show, StyledText } from '@components';

import { useContactListQuery } from '@hooks';

import { debounce } from '@utils';

import styles from './styles';

import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';
import { SelectablePersonTile } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/components/MemeShareSheet';

const InviteContactsSheetContent = ({ onSelect }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };

  const [searchTerm, setSearchTerm] = useState('');
  const { data: contactPages, fetchNextPage } = useContactListQuery({
    query: searchTerm,
  });

  //   const hasSelectedContacts = selectedContacts.data.size > 0;
  const contactList = contactPages?.pages.flat(1) || [];

  // const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const blurHandler = () => {
    // shouldHandleKeyboardEvents.value = false;
  };
  const focusHandler = () => {
    // shouldHandleKeyboardEvents.value = true;
  };

  const debouncedSetSearchTerm = debounce(
    'setContactsSearchTerm',
    setSearchTerm
  );

  const inputChangeHandler = (text: string) => {
    if (text.length === 0) {
      setSearchTerm('');
    }
    debouncedSetSearchTerm(text);
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <StyledText variant="h3">Select Contacts</StyledText>
      <SearchBar
        placeholder="Search contacts"
        onBlur={blurHandler}
        onChangeText={inputChangeHandler}
        onFocus={focusHandler}
      />
      <View style={{ height: '90%' }}>
        <Show
          when={contactList.length > 0}
          fallback={
            <StyledText
              style={{
                textAlign: 'center',
                color: colors.typography.tDisabled,
              }}
            >
              No Contact found
            </StyledText>
          }
        >
          <FlatList
            contentContainerStyle={styles.listWrapper}
            data={contactList}
            initialNumToRender={30}
            keyExtractor={(item, index) => item.id ?? index.toString()}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <StyledText style={{ textAlign: 'center' }}>
                No Contacts found with that name😔
              </StyledText>
            }
            renderItem={({ item }) => {
              if (
                !item ||
                !item.phoneNumbers ||
                item.phoneNumbers.length === 0
              ) {
                return null;
              }
              const phoneNo =
                item.phoneNumbers && item.phoneNumbers.length > 0
                  ? item.phoneNumbers[0].number
                  : '';
              const name = item.name
                ? item.name.length > 30
                  ? item.name.split(' ')[0]
                  : item.name
                : '';

              // const isSelected = selectedContacts.data.has(item.id);
              const toggleSelection = () => {
                onSelect(item);
              };

              return (
                <SelectablePersonTile
                  description={phoneNo}
                  imageUrl={item.image?.uri}
                  isSelected={false}
                  name={name}
                  showSelection={false}
                  onPress={toggleSelection}
                />
              );
            }}
            onEndReached={() => fetchNextPage()}
            onEndReachedThreshold={0.5}
          />
        </Show>
      </View>
    </View>
  );
};

export default InviteContactsSheetContent;
