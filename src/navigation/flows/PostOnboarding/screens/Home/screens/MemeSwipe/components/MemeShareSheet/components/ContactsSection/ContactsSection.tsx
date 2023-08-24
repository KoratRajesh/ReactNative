import { ActivityIndicator, Pressable, View } from 'react-native';

import { SearchIcon, Show, StyledText } from '@components';
import SelectablePersonTile from '../SelectablePersonTile';

import { useContactListQuery } from '@hooks';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';
import { FlatList } from 'react-native-gesture-handler';

const ContactsSection = ({
  children,
  selectedContacts,
  onSearch,
  onSelect,
}: Props) => {
  const { data, fetchNextPage } = useContactListQuery();

  return (
    <Show when={(data?.pages.length ?? 0) > 0}>
      <View style={styles.wrapper}>
        <View style={styles.headerWrapper}>
          <StyledText variant="h4">Contacts</StyledText>
          <Pressable style={styles.dummySearchBar} onPress={onSearch}>
            <SearchIcon color={colors.onyx} />
            <StyledText style={styles.dummySearchBarText} variant="b1">
              Search contacts
            </StyledText>
          </Pressable>
        </View>

        <View style={{ height: '70%' }}>
          <FlatList
            contentContainerStyle={styles.listWrapper}
            data={data?.pages.flat(1)}
            keyExtractor={(_, index) => index.toString()}
            ListFooterComponent={
              <View style={styles.footerWrapper}>
                <ActivityIndicator size="small" />
                {children}
              </View>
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

              const isSelected = selectedContacts.has(item.id);
              const toggleSelection = () => onSelect(item);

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
      </View>
    </Show>
  );
};

export default ContactsSection;
