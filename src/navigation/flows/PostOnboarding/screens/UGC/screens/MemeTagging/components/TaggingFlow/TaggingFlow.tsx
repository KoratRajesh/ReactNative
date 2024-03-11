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
  ({ updateScrollPercent, crossButtonPress, meme, identifier }, scrollRef) => {
    const { miscTagsToRender, langTagsToRender } = useUgcTaggingHelpers();
    return (
      <ScrollView
        ref={scrollRef}
        bounces={false}
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
        onScroll={updateScrollPercent}
      >
        <TopMeme
          crossButtonPress={crossButtonPress}
          identifier={identifier}
          meme={meme}
        />
        <View style={styles.tagsWrapper}>
          <MemeSourceSection meme={meme} />
          <Show when={meme.publishSections.has(2)}>
            <>
              <Divider />
              <SelectableTags
                meme={meme}
                tags={miscTagsToRender as CommonTags}
                type="miscTags"
              />
              <Divider />
              <SelectableTags
                meme={meme}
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
