import {
  BottomSheet,
  BottomSheetRef,
  ForwardIcon,
  StyledText,
  TextButton,
  TickIcon,
} from '@components';
import { FlatList, Pressable, View } from 'react-native';
import { useRef, useState } from 'react';

import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';

const DrinkingField = ({
  onChange,
}: {
  onChange: (value: string[]) => void;
}) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const onSave = (value: string[]) => {
    onChange(value);
  };

  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <FastImage
        source={require('@images/user-profile-edit-screen/drinking.webp')}
        style={{
          width: 20,
          height: 20,
        }}
      />
      <StyledText>Do they drink?</StyledText>
      <View style={{ flex: 1 }} />
      <TextButton
        icon={<ForwardIcon color={colors.primary.yaleBlue} />}
        iconPosition="right"
        label="Add"
        onPress={openBottomSheet}
      />
      <BottomSheet ref={bottomSheetRef} name="drinkingHabit">
        <DrinkingSheet onSave={onSave} />
      </BottomSheet>
    </View>
  );
};

const DrinkingSheet = ({ onSave }: { onSave: (value: string[]) => void }) => {
  const { data } = useFetchInitData({
    select: (data) => data.syAdvancedFilterConfig.drinkingHabitChoices || [],
  });

  const [selectedDrinkingHabit, setSelectedDrinkingHabit] = useState<string[]>(
    []
  );

  const onSelectDrinkingHabit = (value: string) => {
    const newSelectedDrinkingHabit = [...selectedDrinkingHabit];
    if (newSelectedDrinkingHabit.includes(value)) {
      setSelectedDrinkingHabit(
        newSelectedDrinkingHabit.filter((item) => item !== value)
      );
      newSelectedDrinkingHabit.splice(
        newSelectedDrinkingHabit.indexOf(value),
        1
      );
    } else {
      newSelectedDrinkingHabit.push(value);
      setSelectedDrinkingHabit(newSelectedDrinkingHabit);
    }
    onSave(newSelectedDrinkingHabit);
  };

  return (
    <View style={{ paddingHorizontal: 12 }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <FastImage
          source={require('@images/user-profile-edit-screen/drinking.webp')}
          style={{ width: 20, height: 20 }}
        />
        <StyledText>Do they drink?</StyledText>
      </View>
      <FlatList
        data={data}
        renderItem={({ item, index }) => {
          return (
            <View>
              <Pressable
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  paddingHorizontal: 8,
                  paddingVertical: 12,
                }}
                onPress={() => onSelectDrinkingHabit(item.value)}
              >
                <StyledText>{item.label}</StyledText>
                <Checkbox
                  icon={<TickIcon color={colors.common.white} />}
                  isSelected={selectedDrinkingHabit.includes(item.value)}
                  onPress={() => onSelectDrinkingHabit(item.value)}
                />
              </Pressable>
              {index < (data?.length || 0) - 1 && (
                <View
                  style={{
                    height: 1,
                    backgroundColor: colors.divider.dividerWhiteDiv,
                  }}
                />
              )}
            </View>
          );
        }}
      />
    </View>
  );
};

export default DrinkingField;
