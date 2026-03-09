import { Pressable, StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { FlatList } from 'react-native-gesture-handler';
import { useFetchInitData } from '@hooks';
import { Divider, Radio, StyledText } from '@components';
import { RenderedComponentProps } from '../types';
import { useEffect, useState } from 'react';

const SmokingField = ({ onValueChange, userData }: RenderedComponentProps) => {
  const { data: smokingHabitChoices } = useFetchInitData({
    select: (data) => data.smokingHabitChoices,
  });
  const [selectedItem, setSelectedItem] = useState(
    userData?.smokingHabit ?? ''
  );

  useEffect(() => {
    const habit = userData?.smokingHabit;
    if (habit) {
      setSelectedItem(habit);
    }
  }, [userData?.smokingHabit]);

  useEffect(() => {
    onValueChange(selectedItem.length > 0, { smokingHabit: selectedItem });
  }, [selectedItem, onValueChange]);

  const renderItem = ({ item }) => {
    return (
      <Pressable style={styles.tile} onPress={() => setSelectedItem(item)}>
        <StyledText
          style={{
            flex: 1,
            color:
              selectedItem == item
                ? colors.primary.yaleBlue
                : colors.typography.onyx,
          }}
        >
          {item}
        </StyledText>
        <Radio isSelected={selectedItem == item} />
      </Pressable>
    );
  };

  return (
    <View style={styles.wrap}>
      <FieldHeader field="smoking" />
      <FlatList
        contentContainerStyle={styles.listWrapper}
        data={smokingHabitChoices ?? []}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => (
          <Divider color={colors.divider.dividerBlueDiv} />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  listWrapper: { marginBottom: dimensions[2] },
  tile: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingVertical: dimensions[4],
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default SmokingField;
