import { forwardRef, useImperativeHandle, useReducer, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BidirectionalGapContainer,
  Chip,
  InteractiveTag,
  RawField,
} from '@components';
import { BottomSheet } from '../BottomSheet';

import { dimensions, gridSystem } from '@foundation';

import { FormFieldRef, Props } from './types';
import { View } from 'react-native';

type InputItem = string;
type Input = InputItem[];

// TODO: Move this to expo-constants.
const PRONOUNS = [
  'He/Him',
  'She/Her',
  'They/Them',
  'Ey/Em',
  'Xe/Xm',
  'Ze/Zem',
  'Hir/Hirs',
  'Zir/Zirs',
  'Per/Pers',
];

const PronounsField = forwardRef<FormFieldRef<Input>, Props<Input>>(
  (
    {
      defaultValue = [],
      isInitiallyFocused = false,
      bottomSheetContent,
      bottomSheetHeader,
      onEdit,
    },
    ref
  ) => {
    const [{ selectedPronouns }, togglePronoun] = useReducer(
      reducer,
      defaultValue,
      createInitialState
    );

    const [isFocused, setIsFocused] = useState(isInitiallyFocused);
    const [isInvalid, setIsInvalid] = useState(false);

    const { bottom } = useSafeAreaInsets();
    const chipGap = dimensions[4];

    /**
     * TODO: Remove paddingRight and `chipGap` from paddingBottom and
     * bottomSheetContentStyle when gap support is available.
     */
    const bottomSheetStyle = {
      paddingBottom: Math.max(dimensions[9], bottom) - chipGap,
      paddingRight: gridSystem.screenGrid.horizontalPadding - chipGap,
    };
    const bottomSheetChildrenStyle = { paddingRight: chipGap };
    const chipWrapperStyle = { paddingTop: dimensions[7] };

    /**
     * To account for the extra bottom margin generated due to
     * BidirectionalGapContainer.
     *
     * TODO: Remove when flex gap support is available and BidirectionalGapContainer
     * is deleted.
     */
    const tagGap = dimensions[2];
    const fieldStyle = {
      paddingBottom: dimensions[3] - tagGap,
      paddingRight: dimensions[4] - tagGap,
    };

    useImperativeHandle(
      ref,
      () => ({
        blur: () => setIsFocused(false),
        focus: () => setIsFocused(true),
        getValue: () => [...selectedPronouns],
        setIsValid: (isValid) => setIsInvalid(!isValid),
        getIsValid: () => selectedPronouns.size > 0,
      }),
      [selectedPronouns]
    );

    const editHandler = () => {
      if (onEdit) {
        onEdit();
      } else {
        setIsFocused(true);
      }
    };

    let renderedChips = null;
    if (isFocused) {
      renderedChips = PRONOUNS.map((pronoun) => {
        const isSelected = selectedPronouns.has(pronoun);
        const pressHandler = () => togglePronoun(pronoun);

        return (
          <Chip
            key={pronoun}
            isSelected={isSelected}
            label={pronoun}
            onChange={pressHandler}
          />
        );
      });
    }

    const renderedPronouns = [];
    selectedPronouns.forEach((pronoun) => {
      const removePronoun = () => togglePronoun(pronoun);

      renderedPronouns.push(
        <InteractiveTag
          key={pronoun}
          colorScheme="purple"
          label={pronoun}
          onPress={removePronoun}
        />
      );
    });

    const renderedField = isFocused ? (
      <RawField
        isFocused
        invalidFeedbackText="At least 1 pronoun should be selected"
        isInvalid={isInvalid}
        label="My pronouns are"
        placeholder="Select pronouns"
        style={fieldStyle}
      >
        <BidirectionalGapContainer gap={tagGap}>
          {renderedPronouns}
        </BidirectionalGapContainer>
      </RawField>
    ) : (
      <BidirectionalGapContainer gap={tagGap}>
        {renderedPronouns}
        <InteractiveTag variant="add" onPress={editHandler} />
      </BidirectionalGapContainer>
    );

    return (
      <>
        {renderedField}

        {/**
         * TODO: Optimize render by scoping out bottom sheet since the chip component
         * maintains its own state.
         */}
        {/* TODO: Remove style prop when flex gap support is available. */}
        <BottomSheet isVisible={isFocused} style={bottomSheetStyle}>
          <View style={bottomSheetChildrenStyle}>{bottomSheetHeader}</View>
          <BidirectionalGapContainer gap={chipGap} style={chipWrapperStyle}>
            {renderedChips}

            {/* TODO: Add actions to the respective chips. */}
            <Chip key="Prefer not to say" label="Prefer not to say" />
            <Chip key="Not listed" label="Not listed" />
          </BidirectionalGapContainer>
          <View style={bottomSheetChildrenStyle}>{bottomSheetContent}</View>
        </BottomSheet>
      </>
    );
  }
);

const createInitialState = (data: Input) => {
  return { selectedPronouns: new Set(data) };
};

const reducer = (
  state: { selectedPronouns: Set<InputItem> },
  pronoun: InputItem
) => {
  if (state.selectedPronouns.has(pronoun)) {
    state.selectedPronouns.delete(pronoun);
  } else {
    state.selectedPronouns.add(pronoun);
  }

  return { ...state };
};

export { PronounsField };
