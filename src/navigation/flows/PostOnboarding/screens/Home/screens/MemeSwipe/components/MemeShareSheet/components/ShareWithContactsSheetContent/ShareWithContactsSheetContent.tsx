import { BaseButton, SearchBar, Show, StyledText } from '@components';
import {
  ContactListQueryPageItem,
  SHAREABLE_PLATFORM_LIST,
  useContactListQuery,
  useShareMemeMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { ActivityIndicator, View } from 'react-native';

import { dimensions } from '@foundation';
import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { debounce } from '@utils';
import { useState } from 'react';
import { FlatList } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import SelectablePersonTile from '../SelectablePersonTile';
import styles from './styles';
import type { Props } from './types';

const ShareWithContactsSheetContent = ({ data, onSubmit }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const buttonWrapperStyle = { paddingBottom: dimensions[5] };
  const [searchTerm, setSearchTerm] = useState('');
  const { data: contactPages, fetchNextPage } = useContactListQuery({
    query: searchTerm,
  });
  const { mutate } = useShareMemeMutation();
  const [selectedContacts, setSelectedContacts] = useState({
    data: new Map<ContactListQueryPageItem['id'], ContactListQueryPageItem>(),
  });
  const hasSelectedContacts = selectedContacts.data.size > 0;
  const contactList = contactPages?.pages.flat(1) || [];

  const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const blurHandler = () => {
    shouldHandleKeyboardEvents.value = false;
  };
  const focusHandler = () => {
    shouldHandleKeyboardEvents.value = true;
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

  const submitButtonLabel = `Send separately (${selectedContacts.data.size})`;
  const shareMemeWithContacts = () => {
    const textPlatformData = SHAREABLE_PLATFORM_LIST.find(
      (platform) => platform.name === 'Text'
    );

    const selectedContactList: Parameters<typeof mutate>[0]['contactList'] = [];
    const contactWithoutNameList: Parameters<
      typeof mutate
    >[0]['contactsWithoutName'] = [];

    selectedContacts.data.forEach((contact) => {
      if (contact.name) {
        selectedContactList.push({
          contactName: contact.name,
          contactNo: contact.phoneNumbers?.[0].number ?? '',
        });
      } else {
        contactWithoutNameList.push(contact.phoneNumbers?.[0].number ?? '');
      }
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.ShareContactsBottomSheet,
      eventName: 'Share with Contacts',
      properties: {
        postId: data.id,
        screen: data.screen,
        shareUrl: data.shareUrl,
        contactList: [...selectedContactList, ...contactWithoutNameList],
      },
    });
    mutate({
      contentType: data.type,
      contentUrl: data.shareUrl,
      memeId: data.id,
      platformId: textPlatformData?.id ?? 1,
      platformName: textPlatformData?.name ?? 'Text',
      type: 'external',
      contactList: selectedContactList,
      contactsWithoutName: contactWithoutNameList,
      flow: data.flow,
    });

    onSubmit();
  };

  return (
    <View
      style={[
        styles.wrapper,
        wrapperStyle,
        hasSelectedContacts ? styles.selectedContactsWrapper : null,
      ]}
    >
      <SearchBar
        placeholder="Search contacts"
        onBlur={blurHandler}
        onChangeText={inputChangeHandler}
        onFocus={focusHandler}
      />
      <View style={{ height: '90%' }}>
        <FlatList
          contentContainerStyle={styles.listWrapper}
          data={contactList}
          extraData={selectedContacts.data}
          keyExtractor={(_, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <StyledText style={{ textAlign: 'center' }}>
              No Contacts found with that name😔
            </StyledText>
          }
          ListFooterComponent={
            <Show when={contactList.length != 0}>
              <ActivityIndicator size="small" />
            </Show>
          }
          renderItem={({ item }) => {
            if (!item) {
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

            const isSelected = selectedContacts.data.has(item.id);
            const toggleSelection = () => {
              if (selectedContacts.data.has(item.id)) {
                setSelectedContacts((prev) => {
                  const data = new Map(prev?.data ?? new Map());
                  data.delete(item.id);
                  return { data };
                });
              } else {
                setSelectedContacts((prev) => {
                  const data = new Map(prev?.data ?? new Map());
                  data.set(item.id, item);
                  return { data };
                });
              }
            };

            return (
              <SelectablePersonTile
                description={phoneNo}
                imageUrl={item.image?.uri}
                isSelected={isSelected}
                name={name}
                onPress={toggleSelection}
              />
            );
          }}
          onEndReached={() => fetchNextPage()}
          onEndReachedThreshold={0.1}
        />
      </View>
      <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
        <BaseButton label={submitButtonLabel} onPress={shareMemeWithContacts} />
      </View>
    </View>
  );
};

export default ShareWithContactsSheetContent;
