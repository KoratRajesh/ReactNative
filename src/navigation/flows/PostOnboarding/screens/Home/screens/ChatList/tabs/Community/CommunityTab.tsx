import { FlatList, View } from 'react-native';
import { useAvailableCommunitiesQuery, useGetCommunityInfo } from '@hooks';

import { CommunityCard } from './components';
import styles from './styles';

const CommunityTab = () => {
  const { data: availableCommunities } = useAvailableCommunitiesQuery({});
  const { data: communities } = useGetCommunityInfo({
    communityIdentifiers: availableCommunities
      ? availableCommunities?.data.map((a) => {
          return a.community_identifier;
        })
      : [],
  });

  const renderItem = ({ item }) => {
    return <CommunityCard communityData={item} />;
  };
  return (
    <View style={styles.wrapper}>
      <FlatList data={communities} renderItem={renderItem} />
      {/* <CommunityCard /> */}
    </View>
  );
};

export default CommunityTab;
