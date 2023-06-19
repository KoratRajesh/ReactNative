import { useRef } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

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

import { useScrollPercent } from '@hooks';

import styles from './styles';
import type { RefMap } from './types';
import type { ExtraProfileSection } from '../../types';

const Card = () => {
  const { scrollPercent, updateScrollPercent } = useScrollPercent();

  const bingeListFieldRef = useRef<FieldRef>(null);
  const memesFieldRef = useRef<FieldRef>(null);
  const musicListFieldRef = useRef<FieldRef>(null);
  const photoDumpFieldRef = useRef<FieldRef>(null);
  const promptAnswerFieldRef = useRef<FieldRef>(null);
  const schoolFieldRef = useRef<FieldRef>(null);
  const workFieldRef = useRef<FieldRef>(null);

  const refMap = {
    Memes: memesFieldRef,
    Music: musicListFieldRef,
    Photos: photoDumpFieldRef,
    Prompt: promptAnswerFieldRef,
    School: schoolFieldRef,
    Shows: bingeListFieldRef,
    Work: workFieldRef,
  } satisfies RefMap;
  const onPress = (label: ExtraProfileSection) => {
    const currentRef = refMap[label];
    currentRef.current?.onAddField();
  };

  return (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        bounces={false}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        onScroll={updateScrollPercent}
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

          <UnfilledSections pressHandler={onPress} />
        </View>
      </Animated.ScrollView>

      <View style={styles.scrollIndicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>
    </View>
  );
};

export default Card;
