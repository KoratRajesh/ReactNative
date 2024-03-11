import { forwardRef } from 'react';
import { View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import { Divider, Show } from '@components';
import type { CommonTags } from '@api/v3/ugc/types';

import TopMeme from '../TopMeme';
import MemeSourceSection from '../MemeSourceSection';
import SelectableTags from '../SelectableTags';
import CategoryTags from '../CategoryTags';

import styles from './styles';
import { Props } from './types';
import { useUgcTaggingHelpers } from '../../utils';

const TaggingFlow = forwardRef<ScrollView, Props>(
  ({ updateScrollPercent, crossButtonPress }, scrollRef) => {
    const { miscTagsToRender, langTagsToRender, currentPublishSections } =
      useUgcTaggingHelpers();
    return (
      <ScrollView
        ref={scrollRef}
        bounces={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
        onScroll={updateScrollPercent}
      >
        <TopMeme crossButtonPress={crossButtonPress} />
        <View style={styles.tagsWrapper}>
          <MemeSourceSection />
          <Show when={currentPublishSections.has(2)}>
            <>
              <Divider />
              <SelectableTags
                tags={miscTagsToRender as CommonTags}
                type="miscTags"
              />
              <Divider />
              <SelectableTags
                tags={langTagsToRender as CommonTags}
                type="languages"
              />
              <Divider />
              <CategoryTags />
            </>
          </Show>
        </View>
      </ScrollView>
    );
  }
);

export default TaggingFlow;
