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

const SmokingField = ({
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
            source={require('@images/user-profile-edit-screen/smoking.webp')}
            style={styles.image}
          />
          <StyledText style={styles.title}>Do they smoke?</StyledText>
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
      <BottomSheet ref={bottomSheetRef} name="smokingHabit">
        <SmokingSheet onSave={onSave} />
      </BottomSheet>
    </>
  );
};

const SmokingSheet = ({ onSave }: { onSave: (value: string[]) => void }) => {
  const { data } = useFetchInitData({
    select: (data) => data.syAdvancedFilterConfig.smokingHabitChoices || [],
  });

  const [selectedSmokingHabit, setSelectedSmokingHabit] = useState<string[]>(
    []
  );

  const onSelectSmokingHabit = (value: string) => {
    const newSelectedSmokingHabit = [...selectedSmokingHabit];
    if (newSelectedSmokingHabit.includes(value)) {
      setSelectedSmokingHabit(
        newSelectedSmokingHabit.filter((item) => item !== value)
      );
      newSelectedSmokingHabit.splice(newSelectedSmokingHabit.indexOf(value), 1);
    } else {
      newSelectedSmokingHabit.push(value);
      setSelectedSmokingHabit(newSelectedSmokingHabit);
    }
    onSave(newSelectedSmokingHabit);
  };

  return (
    <View style={styles.sheetWrapper}>
      <View style={styles.header}>
        <FastImage
          source={require('@images/user-profile-edit-screen/smoking.webp')}
          style={styles.sheetImage}
        />
        <StyledText style={styles.sheetTitle} variant="h4">
          Do they smoke?
        </StyledText>
      </View>
      <FlatList
        data={data}
        renderItem={({ item, index }) => {
          return (
            <View>
              <Pressable
                style={styles.itemWrap}
                onPress={() => onSelectSmokingHabit(item.value)}
              >
                <StyledText>{item.label}</StyledText>
                <Checkbox
                  icon={<TickIcon color={colors.common.white} />}
                  isSelected={selectedSmokingHabit.includes(item.value)}
                  onPress={() => onSelectSmokingHabit(item.value)}
                />
              </Pressable>
              {index < (data?.length || 0) - 1 && (
                <View style={styles.separator} />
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
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  image: {
    height: 20,
    width: 20,
  },
  itemWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  separator: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1,
  },
  sheetImage: {
    height: 20,
    width: 20,
  },
  sheetTitle: {
    flex: 1,
  },
  sheetWrapper: {
    gap: 12,
    paddingHorizontal: 20,
  },
  title: { flex: 1 },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});

export default SmokingField;
