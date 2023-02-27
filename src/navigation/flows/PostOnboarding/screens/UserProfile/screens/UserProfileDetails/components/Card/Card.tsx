import { NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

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

import styles from './styles';

const Card = () => {
  const scrollPercent = useSharedValue(0);
  const updatePercent = ({
    nativeEvent,
  }: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollPercent.value =
      (nativeEvent.contentOffset.y * 100) /
      (nativeEvent.contentSize.height - nativeEvent.layoutMeasurement.height);
  };

  return (
    <View style={styles.wrapper}>
      <Animated.ScrollView
        bounces={false}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        onScroll={updatePercent}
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
