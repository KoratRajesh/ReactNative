import {
  forwardRef,
  ReactNode,
  useImperativeHandle,
  useReducer,
  useState,
} from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import {
  Chip,
  Divider,
  InteractiveTag,
  RawField,
  Show,
  WavyBottomSheet,
} from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import styles from './styles';

import { FormFieldRef, Props } from '../types';
import { UserDetailsFormFieldType } from '../../../types';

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
    const bottomSheetStyle = { paddingBottom: Math.max(dimensions[9], bottom) };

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

    return (
      <>
        <Show
          when={isFocused}
          fallback={
            <View style={styles.tagsWrapper}>
              {renderedPronouns}
              <InteractiveTag variant="add" onPress={editHandler} />
            </View>
          }
        >
          <View style={styles.wrapper}>
            <Show when={!isFirstField}>
              <Divider />
            </Show>
            <RawField
              isFocused
              invalidFeedbackText="At least 1 pronoun should be selected"
              isInvalid={isInvalid}
              label="My pronouns are"
              placeholder="Select pronouns"
              style={styles.tagsWrapper}
            >
              {renderedPronouns}
            </RawField>
          </View>
        </Show>

        {/**
         * TODO: Optimize render by scoping out bottom sheet since the chip component
         * maintains its own state.
         */}
        <WavyBottomSheet isVisible={isFocused} style={bottomSheetStyle}>
          {bottomSheetHeader}
          <View style={styles.chipsWrapper}>
            {renderedChips}

            {/* TODO: Add actions to the respective chips. */}
            <Chip
              key="Prefer not to say"
              isSelected={false}
              label="Prefer not to say"
            />
            <Chip key="Not listed" isSelected={false} label="Not listed" />
          </View>
          <View>{bottomSheetContent}</View>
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
