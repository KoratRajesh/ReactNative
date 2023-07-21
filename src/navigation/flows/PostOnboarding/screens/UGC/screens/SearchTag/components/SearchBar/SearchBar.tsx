import { Fragment, useRef } from 'react';
import { View } from 'react-native';
import { FlatList, TouchableOpacity } from 'react-native-gesture-handler';

import {
  Chip,
  CrossIcon,
  OuterShadowView,
  SearchBar,
  Show,
  StyledText,
} from '@components';
import { dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { TextInputRef } from '@components/oasis/SearchBar/types';

const TagSearchBar = ({
  isMenuVisible,
  tags,
  onSelect,
  setLocalQuery,
  removeTag,
  selectedTags,
}: Props) => {
  const searchRef = useRef<TextInputRef>(null);
  return (
    <>
      <SearchBar
        ref={searchRef}
        disabled={selectedTags.size == 3}
        placeholder="Elonmusk, bollywood, students.."
        onChangeText={setLocalQuery}
      />
      <Show when={isMenuVisible}>
        <OuterShadowView shadowVariant="none">
          <View style={styles.searchMenuList}>
            <FlatList
              scrollEnabled
              data={tags}
              keyboardShouldPersistTaps="always"
              renderItem={({ item, index }) => {
                const isNotLast = index !== tags.length - 1;
                return (
                  <Fragment key={item.id}>
                    <TouchableOpacity
                      style={styles.searchMenuOption}
                      onPress={() => {
                        onSelect(item);
                        searchRef.current?.clear();
                      }}
                    >
                      <StyledText variant="b1-m">{item.name}</StyledText>
                    </TouchableOpacity>
                    <Show when={isNotLast}>
                      <View style={styles.searchMenuDivider} />
                    </Show>
                  </Fragment>
                );
              }}
            />
          </View>
        </OuterShadowView>
      </Show>
      <Show when={!isMenuVisible}>
        <View style={styles.chipWrapper}>
          {Array.from(selectedTags.entries()).map(([key, tag]) => (
            <Chip
              key={key}
              isSelected
              icon={<CrossIcon size={dimensions[4]} />}
              label={tag.name}
              onIconPress={() => removeTag(tag)}
            />
          ))}
        </View>
      </Show>
    </>
  );
};

export default TagSearchBar;
