import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';
import PeopleSectionGroup from '../PeopleSectionGroup';
import PlatformSection from '../PlatformSection';

import styles from './styles';

import type { Props } from './types';
import { useEffect } from 'react';
import { AnalyticsManager } from '@managers';

const ShareMemeSheetContent = ({ data, onContactsOpen, onSubmit }: Props) => {
  useEffect(() => {
    AnalyticsManager.registerScreen('Share meme screen');
  }, []);
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <View style={styles.headerTitleWrapper}>
          <FastImage source={{ uri: data.shareUrl }} style={styles.image} />
          <StyledText style={styles.headerTitle} variant="b2-m">
            Laugh your way to love
          </StyledText>
        </View>

        <PlatformSection
          contentId={data.id}
          contentType={data.type}
          contentUrl={data.shareUrl}
          screen={`${data.screen}`}
          onPlatformPress={onSubmit}
        />
      </View>
      <PeopleSectionGroup
        data={data}
        onContactsOpen={onContactsOpen}
        onSubmit={onSubmit}
      />
    </View>
  );
};

export default ShareMemeSheetContent;
