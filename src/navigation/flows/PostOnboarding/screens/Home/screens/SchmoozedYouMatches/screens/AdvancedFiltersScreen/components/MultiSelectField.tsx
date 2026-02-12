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
import { memo, useCallback, useEffect, useRef, useState } from 'react';

import { Checkbox } from '@navigation/flows/Onboarding/screens/NameGenderForm/components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors } from '@foundation';

interface Choice {
  label: string;
  value: string;
}

type ImageSource = ReturnType<typeof require>;

interface MultiSelectFieldProps {
  bottomSheetName: string;
  choices: Choice[];
  icon: ImageSource;
  initialValue?: string[];
  onChange: (value: string[]) => void;
  onInteractionStart?: () => void;
  title: string;
}

const MultiSelectField = memo(
  ({
    bottomSheetName,
    choices,
    icon,
    initialValue = [],
    onChange,
    onInteractionStart,
    title,
  }: MultiSelectFieldProps) => {
    const bottomSheetRef = useRef<BottomSheetRef>(null);

    const openBottomSheet = useCallback(() => {
      bottomSheetRef.current?.present();
    }, []);

    const handleSave = useCallback(
      (value: string[]) => {
        if (onInteractionStart) {
          bottomSheetRef.current?.dismiss();
          setTimeout(() => {
            onInteractionStart();
          }, 200);
          return;
        }
        onChange(value);
      },
      [onChange, onInteractionStart]
    );

    const onPressCross = useCallback(
      (name: string) => {
        onChange(initialValue.filter((item) => item !== name));
        onInteractionStart?.();
      },
      [initialValue, onChange, onInteractionStart]
    );

    return (
      <>
        <View style={styles.container}>
          <View style={styles.wrapper}>
            <FastImage source={icon} style={styles.image} />
            <StyledText style={styles.title}>{title}</StyledText>
            <TextButton
              icon={<ForwardIcon color={colors.primary.yaleBlue} />}
              iconPosition="right"
              label={initialValue.length > 0 ? 'Edit' : 'Add'}
              onPress={openBottomSheet}
            />
          </View>
          {initialValue.length > 0 && (
            <View style={styles.chipsContainer}>
              {initialValue.map((item) => {
                const choice = choices.find((c) => c.value === item);
                return (
                  <Chip
                    key={item}
                    label={choice?.label || item}
                    onRemove={() => onPressCross(item)}
                  />
                );
              })}
            </View>
          )}
        </View>
        <BottomSheet ref={bottomSheetRef} name={bottomSheetName}>
          <SelectionSheet
            choices={choices}
            icon={icon}
            initialValue={initialValue}
            title={title}
            onSave={handleSave}
          />
        </BottomSheet>
      </>
    );
  }
);

const Chip = memo(
  ({ label, onRemove }: { label: string; onRemove: () => void }) => (
    <View style={styles.chip}>
      <StyledText style={styles.chipText} variant="b2-m">
        {label}
      </StyledText>
      <Pressable onPress={onRemove}>
        <CrossIcon color={colors.typography.vampireBlack} size={16} />
      </Pressable>
    </View>
  )
);

const SelectionSheet = memo(
  ({
    choices,
    icon,
    initialValue = [],
    onSave,
    title,
  }: {
    choices: Choice[];
    icon: ImageSource;
    initialValue?: string[];
    onSave: (value: string[]) => void;
    title: string;
  }) => {
    const [selectedValues, setSelectedValues] =
      useState<string[]>(initialValue);
    useEffect(() => {
      setSelectedValues(initialValue);
    }, [initialValue]);

    const onSelectValue = useCallback(
      (value: string) => {
        const isSelected = selectedValues.includes(value);
        const newSelected = isSelected
          ? selectedValues.filter((item) => item !== value)
          : [...selectedValues, value];
        setSelectedValues(newSelected);
        onSave(newSelected);
      },
      [onSave, selectedValues]
    );

    const renderItem = useCallback(
      ({ item, index }: { item: Choice; index: number }) => {
        const isSelected = selectedValues.includes(item.value);
        const isLastItem = index === choices.length - 1;

        return (
          <View>
            <Pressable
              style={styles.itemWrap}
              onPress={() => onSelectValue(item.value)}
            >
              <StyledText
                style={{
                  color: isSelected
                    ? colors.primary.yaleBlue
                    : colors.typography.onyx,
                }}
              >
                {item.label}
              </StyledText>
              <View pointerEvents="none">
                <Checkbox
                  icon={<TickIcon color={colors.common.white} />}
                  isSelected={isSelected}
                  onPress={() => {}}
                />
              </View>
            </Pressable>
            {!isLastItem && <View style={styles.separator} />}
          </View>
        );
      },
      [selectedValues, choices.length, onSelectValue]
    );

    const keyExtractor = useCallback((item: Choice) => item.value, []);

    return (
      <View style={styles.sheetWrapper}>
        <View style={styles.header}>
          <FastImage source={icon} style={styles.sheetImage} />
          <StyledText style={styles.sheetTitle} variant="h4">
            {title}
          </StyledText>
        </View>
        <FlatList
          removeClippedSubviews
          data={choices}
          initialNumToRender={10}
          keyExtractor={keyExtractor}
          maxToRenderPerBatch={10}
          renderItem={renderItem}
          windowSize={5}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 6,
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
    paddingVertical: 16,
  },
  separator: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: 1.2,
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

export default MultiSelectField;
