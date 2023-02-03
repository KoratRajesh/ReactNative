import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import { Divider, Stack } from '@components';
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
import ProfilePic from '../ProfilePic';
import UnfilledSections from '../UnfilledSections';

import styles from './styles';
import { dimensions } from '@foundation';

const Card = () => {
  return (
    <View style={styles.wrapper}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ProfilePic />

        <View style={styles.formWrapper}>
          <Stack gap={dimensions[3]}>
            <NameAgeField />
            <GenderField />
            <PronounsField />
          </Stack>

          {/**
           * Divider wrappers for bottom & top margins are used instead of wrapping the
           * whole list of fields with `Stack` (for gap) because `PronounsField` uses
           * `BidirectionalContainer` to render pronoun tags which adds additional margin
           * to the last row elements. To keep the overall spacing balanced, the divider's
           * top margin is reduced by the same amount.
           *
           * TODO: Revise spacing when gap support is available.
           */}
          <View style={styles.firstDivider}>
            <Divider />
          </View>

          <PhotoDumpField />

          <View style={styles.divider}>
            <Divider />
          </View>

          <PromptAnswerField />

          <View style={styles.divider}>
            <Divider />
          </View>

          <MemesField />

          <View style={styles.divider}>
            <Divider />
          </View>

          <SchoolField />

          <View style={styles.divider}>
            <Divider />
          </View>

          <BingeListField />

          <View style={styles.divider}>
            <Divider />
          </View>

          <MusicListField />

          <View style={styles.divider}>
            <Divider />
          </View>

          <WorkField />

          <View style={styles.divider}>
            <Divider />
          </View>

          <UnfilledSections
            sections={[
              'MEMES',
              'MUSIC',
              'PHOTOS',
              'PROMPT',
              'SCHOOL',
              'TV_SHOWS',
              'WORK',
            ]}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default Card;
