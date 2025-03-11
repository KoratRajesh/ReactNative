// import { useEffect, useRef, useState } from 'react';
// import { Pressable, View } from 'react-native';

// import { FlatList } from 'react-native-gesture-handler';

// import {
//   IconButton,
//   PlusIcon,
//   SearchBar,
//   SearchBarRef,
//   Show,
//   StyledText,
// } from '@components';
// import * as Haptics from 'expo-haptics';

// import {
//   TagMemeItemData,
//   useMemeTaggingData,
//   useSearchTagsQuery,
// } from '@hooks';

// import styles from './styles';
// import { colors, dimensions } from '@foundation';

// import type { Props } from './types';
// import { getSelectedSeedsV2 } from '../../../../utils';
// import Toast from 'react-native-toast-message';
// import { useBottomSheetInternal } from '@gorhom/bottom-sheet';

// const SearchTagSheet = ({ onAdd, categoryId, searchType }: Props) => {
//   const { data: memeTaggingData } = useMemeTaggingData();
//   const [searchTerm, setSearchTerm] = useState('');
//   const isSearchTermNotEmpty = searchTerm.length > 0;
//   let placeholder = '';
//   let header = '';
//   switch (searchType) {
//     case 'backend':
//       placeholder = 'Elonmusk, bollywood, students..';
//       header = 'Add your tags';
//       break;
//     case 'movies':
//       placeholder = 'Search & add movies / shows';
//       header = 'Add Movies / Show';
//       break;
//     case 'artist':
//       placeholder = 'Search & add artists / band';
//       header = 'Add Artists / Band';
//       break;
//     case 'sports':
//       placeholder = 'Search & add sports';
//       header = 'Add Sports';
//       break;
//     default:
//       break;
//   }

//   const searchBarRef = useRef<SearchBarRef>(null);
//   const searchData = useSearchTagsQuery({
//     query: searchTerm,
//     keepPreviousData: true,
//     categoryId,
//     searchType,
//   });
//   const hasSearchResults =
//     !searchData.isLoading && !searchData.isError && searchData.data.length > 0;
//   const isSearchResultsVisible = isSearchTermNotEmpty && hasSearchResults;

//   const { shouldHandleKeyboardEvents } = useBottomSheetInternal();

//   const focusHandler = () => {
//     shouldHandleKeyboardEvents.value = true;
//   };

//   const blurHandler = () => {
//     shouldHandleKeyboardEvents.value = false;
//   };

//   useEffect(() => {
//     setTimeout(() => {
//       searchBarRef.current?.focus();
//     }, 200);
//   }, []);

//   return (
//     <View style={styles.wrapper}>
//       <StyledText
//         style={{ textAlign: 'center', marginTop: 16, marginBottom: 20 }}
//         variant="h3"
//       >
//         {header}
//       </StyledText>
//       <SearchBar
//         ref={searchBarRef}
//         maxLength={64}
//         placeholder={placeholder}
//         onBlur={blurHandler}
//         onChangeText={setSearchTerm}
//         onFocus={focusHandler}
//       />
//       <Show when={isSearchResultsVisible}>
//         <View style={styles.searchResults}>
//           <FlatList
//             ItemSeparatorComponent={Divider}
//             contentContainerStyle={styles.searchMenuList}
//             data={searchData.data}
//             keyboardShouldPersistTaps="handled"
//             renderItem={({ item }) => {
//               const addMediaItemAndCloseMenu = () => {
//                 const groups = getSelectedSeedsV2(
//                   memeTaggingData?.currentMeme as TagMemeItemData
//                 );
//                 const namesOfGroups = groups.map((group) => group.name);
//                 if (namesOfGroups.includes(item.name)) {
//                   Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
//                   Toast.show({
//                     type: 'warningToast',
//                     text1: 'You have already selected this tag',
//                   });
//                   return;
//                 }
//                 onAdd(transformItemToCamelcase(item));
//                 searchBarRef.current?.clear();
//               };
//               return (
//                 <Tile name={item.name} onPress={addMediaItemAndCloseMenu} />
//               );
//             }}
//           />
//         </View>
//       </Show>
//     </View>
//   );
// };

// const Divider = () => {
//   return <View style={styles.divider} />;
// };

// const Tile = ({ name, onPress }) => {
//   return (
//     <Pressable style={styles.tile} onPress={onPress}>
//       <View style={styles.tileLabelWrapper}>
//         <StyledText style={styles.tileLabel} variant="b1-m">
//           {name}
//         </StyledText>
//       </View>
//       <IconButton
//         icon={<PlusIcon color={colors.common.white} size={dimensions[3]} />}
//         size="sm"
//       />
//     </Pressable>
//   );
// };

// export default SearchTagSheet;

// const transformItemToCamelcase = (item) => {
//   return {
//     id: item.id,
//     name: item.name,
//     type: item.type,
//     typeMeta: item.type_meta,
//     isSelected: item.isSelected,
//     categoryId: item.categoryId,
//   };
// };
