import { Show, StyledText } from '@components';

import { Community } from '@hooks';
import { FlatList } from 'react-native-gesture-handler';
import { Props } from './types';
import SelectablePersonTile from '../SelectablePersonTile';
import { View } from 'react-native';
import styles from './styles';
import { useCallback } from 'react';

const CommunitySection = ({ communities, selectedRooms, onSelect }: Props) => {
  const renderItem = useCallback(
    ({ item }: { item: Community }) => {
      const isSelected = selectedRooms.has(item.chatroomId);

      const toggleSelection = () => onSelect(item);
      return (
        <SelectablePersonTile
          imageUrl={item.mainImage}
          isSelected={isSelected}
          name={item.title}
          showSelection={selectedRooms.size > 0}
          onPress={toggleSelection}
        />
      );
    },
    [onSelect, selectedRooms]
  );

  return (
    <Show when={communities.length > 0}>
      <View
        style={{
          overflow: 'hidden',
          marginTop: 20,
        }}
      >
        <View style={styles.wrapper}>
          <View style={styles.headerWrapper}>
            <StyledText variant="h4">Communities</StyledText>
          </View>
          <FlatList
            horizontal
            contentContainerStyle={styles.listWrapper}
            data={communities}
            keyExtractor={(item) => item.chatroomId}
            renderItem={renderItem}
            scrollEnabled={communities.length > 4}
          />
        </View>
      </View>
    </Show>
  );
};

export default CommunitySection;
