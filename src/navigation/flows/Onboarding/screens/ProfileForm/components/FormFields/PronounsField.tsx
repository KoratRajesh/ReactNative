import {
  forwardRef,
  ReactNode,
  useImperativeHandle,
  useReducer,
  useState,
} from 'react';
import { View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import {
  BidirectionalGapContainer,
  Chip,
  Divider,
  InteractiveTag,
  RawField,
  Show,
  Stack,
  WavyBottomSheet,
} from '@components';

import { dimensions, gridSystem } from '@foundation';

import { FormFieldRef, Props } from './types';
import { UserDetailsFormFieldType } from '../../types';

const pronouns: string[] = Constants.expoConfig?.extra?.userPronouns;

type Input = UserDetailsFormFieldType['PRONOUNS'];

const PronounsField = forwardRef<FormFieldRef<'PRONOUNS'>, Props<'PRONOUNS'>>(
  (
    {
      defaultValue = [],
      isFirstField = false,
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

    let renderedChips: ReactNode[] | null = null;
    if (isFocused) {
      renderedChips = pronouns.map((pronoun) => {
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

    const renderedPronouns: ReactNode[] = [];
    selectedPronouns.forEach((pronoun) => {
      const removePronoun = () => togglePronoun(pronoun);

      renderedPronouns.push(
        <InteractiveTag
          key={pronoun}
          colorScheme="purple"
          label={pronoun}
          variant="edit"
          onPress={removePronoun}
        />
      );
    });

    /**
     * To account for the extra bottom margin generated due to
     * BidirectionalGapContainer.
     *
     * TODO: Remove when flex gap support is available and BidirectionalGapContainer
     * is deleted.
     */
    const tagGap = dimensions[2];
    const fieldStyle: Pick<ViewStyle, 'paddingBottom' | 'paddingRight'> = {};
    if (renderedPronouns.length > 0) {
      fieldStyle.paddingBottom = dimensions[3] - tagGap;
      fieldStyle.paddingRight = dimensions[4] - tagGap;
    }

    const renderedFieldContent =
      renderedPronouns.length > 0 ? (
        <BidirectionalGapContainer gap={tagGap}>
          {renderedPronouns}
        </BidirectionalGapContainer>
      ) : null;

    return (
      <>
        <Show
          when={isFocused}
          fallback={
            <BidirectionalGapContainer gap={tagGap}>
              {renderedPronouns}
              <InteractiveTag variant="add" onPress={editHandler} />
            </BidirectionalGapContainer>
          }
        >
          <Stack gap={dimensions[3]}>
            {!isFirstField ? <Divider /> : null}
            <RawField
              isFocused
              invalidFeedbackText="At least 1 pronoun should be selected"
              isInvalid={isInvalid}
              label="My pronouns are"
              placeholder="Select pronouns"
              style={fieldStyle}
            >
              {renderedFieldContent}
            </RawField>
          </Stack>
        </Show>

        {/**
         * TODO: Optimize render by scoping out bottom sheet since the chip component
         * maintains its own state.
         */}
        {/* TODO: Remove style prop when flex gap support is available. */}
        <WavyBottomSheet isVisible={isFocused} style={bottomSheetStyle}>
          <View style={bottomSheetChildrenStyle}>{bottomSheetHeader}</View>
          <BidirectionalGapContainer gap={chipGap} style={chipWrapperStyle}>
            {renderedChips}

            {/* TODO: Add actions to the respective chips. */}
            <Chip
              key="Prefer not to say"
              isSelected={false}
              label="Prefer not to say"
            />
            <Chip key="Not listed" isSelected={false} label="Not listed" />
          </BidirectionalGapContainer>
          <View style={bottomSheetChildrenStyle}>{bottomSheetContent}</View>
        </WavyBottomSheet>
      </>
    );
  }
);

const createInitialState = (data: Input) => {
  return { selectedPronouns: new Set(data) };
};

const reducer = (
  state: { selectedPronouns: Set<Input[0]> },
  pronoun: Input[0]
) => {
  if (state.selectedPronouns.has(pronoun)) {
    state.selectedPronouns.delete(pronoun);
  } else {
    state.selectedPronouns.add(pronoun);
  }

  return { ...state };
};

export default PronounsField;
