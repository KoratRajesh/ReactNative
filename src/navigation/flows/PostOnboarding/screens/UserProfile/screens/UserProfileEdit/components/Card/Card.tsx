import { useRef } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { ScrollIndicator } from '@components';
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
        bounces={false}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        onScroll={updatePercent}
      >
        <ProfilePic />

        <View style={styles.formWrapper}>
          <View style={styles.primaryDetailsWrapper}>
            <NameAgeField />
            <GenderField />
            <PronounsField />
          </View>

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
