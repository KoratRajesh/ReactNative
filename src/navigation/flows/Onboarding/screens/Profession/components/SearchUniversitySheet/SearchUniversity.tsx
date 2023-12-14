// import { StyledText } from '@components';
// import { View, Text } from 'react-native'

// const SearchUniversity = () => {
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
//   )
// }

// export default SearchUniversity
