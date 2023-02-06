import { useRef } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { ScrollIndicator, Stack } from '@components';
import {
  BingeListField,
  FieldRef,
  GenderField,
  MemesField,
  MusicListField,
  NameAgeField,
  PhotoDumpField,
  PromptAnswerField,
  PronounsField,
  SchoolField,
  WorkField,
} from '../Fields';
import ProfilePic from '../ProfilePic';
import UnfilledSections from '../UnfilledSections';

import styles from './styles';
import { dimensions } from '@foundation';

import { ExtraProfileSection } from '../../types';

const Card = () => {
  const scrollPercent = useSharedValue(0);
  const updatePercent = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollPercent.value =
      (nativeEvent.contentOffset.y * 100) /
      (nativeEvent.contentSize.height - nativeEvent.layoutMeasurement.height);
  };

  const bingeListFieldRef = useRef<FieldRef>(null);
  const memesFieldRef = useRef<FieldRef>(null);
  const musicListFieldRef = useRef<FieldRef>(null);
  const photoDumpFieldRef = useRef<FieldRef>(null);
  const promptAnswerFieldRef = useRef<FieldRef>(null);
  const schoolFieldRef = useRef<FieldRef>(null);
  const workFieldRef = useRef<FieldRef>(null);

  const unfilledFieldCardPressHandlers = {
    MEMES: () => memesFieldRef.current?.onAddField(),
    MUSIC: () => musicListFieldRef.current?.onAddField(),
    PHOTOS: () => photoDumpFieldRef.current?.onAddField(),
    PROMPT: () => promptAnswerFieldRef.current?.onAddField(),
    SCHOOL: () => schoolFieldRef.current?.onAddField(),
    WATCHLIST: () => bingeListFieldRef.current?.onAddField(),
    WORK: () => workFieldRef.current?.onAddField(),
  } satisfies Record<ExtraProfileSection, () => void>;

  return (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        onScroll={updatePercent}
      >
        <ProfilePic />

        <View style={styles.formWrapper}>
          <Stack gap={dimensions[3]} style={styles.primaryDetailsWrapper}>
            <NameAgeField />
            <GenderField />
            <PronounsField />
          </Stack>

          {/**
           * All the below fields offer `marginBottom` to provide gap between the others.
           * This was done because the information about whether a field is visible or not
           * is not available at this level. Since gap should be there only when the field
           * is visible, it was moved inside the component. This will be fixed when gap
           * support is available (in RN 0.71+).
           *
           * The curly divider is also kept inside these fields for the same reasons.
           *
           * TODO: Remove `marginBottom` from all fields when gap support is available.
           */}

          <PhotoDumpField ref={photoDumpFieldRef} />
          <PromptAnswerField ref={promptAnswerFieldRef} />
          <MemesField ref={memesFieldRef} />
          <SchoolField ref={schoolFieldRef} />
          <BingeListField ref={bingeListFieldRef} />
          <MusicListField ref={musicListFieldRef} />
          <WorkField ref={workFieldRef} />

          <UnfilledSections pressHandlers={unfilledFieldCardPressHandlers} />
        </View>
      </Animated.ScrollView>

      <View style={styles.scrollIndicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>
    </View>
  );
};

export default Card;
