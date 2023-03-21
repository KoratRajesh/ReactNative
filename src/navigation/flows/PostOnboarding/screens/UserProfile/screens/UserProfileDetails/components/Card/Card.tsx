import { View } from 'react-native';
import Animated from 'react-native-reanimated';

import { ScrollIndicator } from '@components';
import ProfilePic from '../ProfilePic';
import {
  BingeListField,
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

import { useScrollPercent } from '@hooks';

import styles from './styles';

const Card = () => {
  const { scrollPercent, updateScrollPercent } = useScrollPercent();

  return (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        bounces={false}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        onScroll={updateScrollPercent}
      >
        <ProfilePic />

        <View style={styles.fieldsWrapper}>
          <View style={styles.primaryFieldsWrapper}>
            <NameAgeField />
            <GenderField />
            <PronounsField />
          </View>

          <PhotoDumpField />
          <PromptAnswerField />
          <MemesField />
          <SchoolField />
          <BingeListField />
          <MusicListField />
          <WorkField />
        </View>
      </Animated.ScrollView>

      <View style={styles.scrollIndicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>
    </View>
  );
};

export default Card;
