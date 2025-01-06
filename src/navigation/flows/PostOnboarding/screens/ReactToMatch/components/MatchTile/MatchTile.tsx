import { View } from 'react-native';

import ImageTile from '../ImageTile';

import styles from './styles';

import type { Props } from './types';

// import { AnalyticsManager, EventEnum } from '@managers';

const MatchTile = ({ profilePicUrl, variant }: Props) => {
  return (
    <View style={styles.wrapper}>
      <ImageTile url={profilePicUrl} variant={variant} />
    </View>
  );
};

export default MatchTile;
