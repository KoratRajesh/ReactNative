import { Fragment, ReactNode, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
// import { useBottomSheetInternal } from '@gorhom/bottom-sheet';
import { Portal } from '@gorhom/portal';

import { OuterShadowView, SearchBar, Show, StyledText } from '@components';

import { useUniversitySearchQuery } from '@hooks';

import styles from './styles';

import type { Props } from './types';

const BottomSheetSearchBar = ({ onSelect }: Props) => {
  const [searchTerm, setSearchTerm] = useState('');
  const isSearchTermNonEmpty = searchTerm.length > 0;

  const {
    data: universityList,
    isLoading,
    isError,
  } = useUniversitySearchQuery({ searchTerm });
  const isDataAvailable = !isLoading && !isError;

  const isMenuVisible = isSearchTermNonEmpty && isDataAvailable;

  /**
   * Based on Bottom sheet keyboard handling guide for custom text inputs.
   * @see {@link https://gorhom.github.io/react-native-bottom-sheet/keyboard-handling}
   */
  // const { shouldHandleKeyboardEvents } = useBottomSheetInternal();
  const focusHandler = () => {
    // shouldHandleKeyboardEvents.value = true;
  };
  const blurHandler = () => {
    // shouldHandleKeyboardEvents.value = false;
  };

  const renderedList: ReactNode[] = [];
  if (isDataAvailable) {
    if ((universityList?.length ?? 0) > 0) {
      universityList?.forEach((universityName, index) => {
        const isNotLast = index !== universityList.length - 1;
        const selectCurrentUniversity = () => onSelect(universityName);

        renderedList.push(
          <Fragment key={universityName}>
            <Pressable
              style={styles.searchMenuOption}
              onPress={selectCurrentUniversity}
            >
              <StyledText variant="b1-m">{universityName}</StyledText>
            </Pressable>
            <Show when={isNotLast}>
              <View style={styles.searchMenuDivider} />
            </Show>
          </Fragment>
        );
      });
    } else {
      const optionLabel = `Add "${searchTerm}"`;
      const selectEnteredUniversity = () => onSelect(searchTerm);

      renderedList.push(
        <Pressable
          key={searchTerm}
          style={styles.searchMenuOption}
          onPress={selectEnteredUniversity}
        >
          <StyledText variant="b1-m">{optionLabel}</StyledText>
        </Pressable>
      );
    }
  }

  return (
    <>
      <SearchBar
        placeholder="Search school"
        onBlur={blurHandler}
        onChangeText={setSearchTerm}
        onFocus={focusHandler}
      />
      <Show when={isMenuVisible}>
        <Portal hostName="schoolSearchMenu">
          <View style={styles.searchMenuWrapper}>
            <OuterShadowView shadowVariant="none">
              <ScrollView
                contentContainerStyle={styles.searchMenuList}
                keyboardShouldPersistTaps="always"
              >
                {renderedList}
              </ScrollView>
            </OuterShadowView>
          </View>
        </Portal>
      </Show>
    </>
  );
};

export default BottomSheetSearchBar;
