import { NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { Divider, ScrollIndicator, Stack } from '@components';
import ProfilePic from '../ProfilePic';
import {
  BingeListField,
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
import { dimensions } from '@foundation';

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
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        onScroll={updatePercent}
      >
        <ProfilePic />

        {/**
         * dimensions[4] is used instead of dimensions[7] because of extra bottom margin by
         * pronouns field. And also for that reason, the remaining fields (after pronouns)
         * are wrapper with a separate stack of dimensions[7] instead of not keeping that
         * and putting dimensions[7] on the outermost stack.
         *
         * TODO: Fix this when gap support is available.
         */}
        <Stack gap={dimensions[4]} style={styles.fieldsWrapper}>
          <Stack gap={dimensions[3]}>
            <NameAgeField />
            <PronounsField />
          </Stack>

          {/**
           * TODO: Move divider inside respective components so that they can also be hid
           * when the particular component isn't visible.
           */}
          <Stack gap={dimensions[7]}>
            <Divider />
            <PhotoDumpField />

            <Divider />
            <PromptAnswerField />

            <Divider />
            <MemesField />

            <Divider />
            <SchoolField />

            <Divider />
            <BingeListField />

            <Divider />
            <MusicListField />

            <Divider />
            <WorkField />
          </Stack>
        </Stack>
      </Animated.ScrollView>

      <View style={styles.scrollIndicatorWrapper}>
        <ScrollIndicator scrollPercentProgress={scrollPercent} />
      </View>
    </View>
  );
};

export default Card;
