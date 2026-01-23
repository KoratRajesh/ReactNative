import {
  BottomSheet,
  BottomSheetRef,
  CrossIcon,
  ForwardIcon,
  StyledText,
  TextButton,
  TickIcon,
} from '@components';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useRef, useState } from 'react';

import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors } from '@foundation';
import { useFetchInitData } from '@hooks';

const DrinkingField = ({
  onChange,
  initialValue = [],
}: {
  onChange: (value: string[]) => void;
  initialValue?: string[];
}) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const onSave = (value: string[]) => {
    onChange(value);
  };

  const openBottomSheet = () => {
    bottomSheetRef.current?.present();
  };

  const onPressCross = (name: string) => {
    onSave(initialValue.filter((item) => item !== name));
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.wrapper}>
          <FastImage
            source={require('@images/user-profile-edit-screen/drinking.webp')}
            style={styles.headerImage}
          />
          <StyledText style={{ flex: 1 }}>Do they drink?</StyledText>
          <TextButton
            icon={<ForwardIcon color={colors.primary.yaleBlue} />}
            iconPosition="right"
            label="Add"
            onPress={openBottomSheet}
          />
        </View>
        {initialValue.length > 0 && (
          <View style={styles.chipsContainer}>
            {initialValue.map((item) => (
              <View key={item} style={styles.chip}>
                <StyledText style={styles.chipText} variant="b2-m">
                  {item}
                </StyledText>
                <Pressable onPress={() => onPressCross(item)}>
                  <CrossIcon color={colors.typography.vampireBlack} size={16} />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>
      <BottomSheet ref={bottomSheetRef} name="drinkingHabit">
        <DrinkingSheet initialValue={initialValue} onSave={onSave} />
      </BottomSheet>
    </>
  );
};

const DrinkingSheet = ({
  onSave,
  initialValue = [],
}: {
  onSave: (value: string[]) => void;
  initialValue?: string[];
}) => {
  const { data } = useFetchInitData({
    select: (data) => data.syAdvancedFilterConfig.drinkingHabitChoices || [],
  });

  const [selectedDrinkingHabit, setSelectedDrinkingHabit] =
    useState<string[]>(initialValue);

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
    <View style={styles.sheetWrapper}>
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
        <StyledText variant="h4">Do they drink?</StyledText>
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

const styles = StyleSheet.create({
  chip: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  chipText: {
    color: colors.greenShades.gShadesGreen_3,
  },
  chipsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    rowGap: 12,
  },
  container: {
    gap: 20,
  },
  headerImage: {
    height: 20,
    width: 20,
  },
  sheetWrapper: { gap: 12, paddingHorizontal: 20 },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});

export default DrinkingField;
