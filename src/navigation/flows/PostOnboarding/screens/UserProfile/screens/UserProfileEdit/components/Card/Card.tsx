import { useRef } from 'react';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { StyledText } from '@components';
import {
  BingeListField,
  FieldRef,
  GenderField,
  MemesField,
  MusicListField,
  PhotoDumpField,
  PromptAnswerField,
  PronounsField,
  SchoolField,
  WorkField,
} from '../Fields';

import UnfilledSections from '../UnfilledSections';

import styles from './styles';
import type { RefMap } from './types';
import type { ExtraProfileSection } from '../../types';

const Card = () => {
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
      >
        {/* <ProfilePic /> */}

        <View style={styles.formWrapper}>
          <View style={styles.primaryDetailsWrapper}>
            {/* <NameAgeField /> */}
            <GenderField />
            <View style={styles.divider} />
            <PronounsField />
            <View style={styles.divider} />
            <SchoolField />
            <View style={styles.divider} />
            <WorkField />
          </View>
          <View style={styles.sectionDivider} />
          <StyledText variant="h4">About you</StyledText>
          <PhotoDumpField ref={photoDumpFieldRef} />
          <PromptAnswerField ref={promptAnswerFieldRef} />
          <MemesField ref={memesFieldRef} />
          {/* <SchoolField ref={schoolFieldRef} /> */}
          <BingeListField ref={bingeListFieldRef} />
          <MusicListField ref={musicListFieldRef} />

          <UnfilledSections pressHandler={onPress} />
        </View>
      </Animated.ScrollView>

      {/* <View style={styles.scrollIndicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View> */}
    </View>
  );
};

export default Card;
