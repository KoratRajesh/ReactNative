import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { BackWithShaftIcon, GradientText, Show } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { dimensions } from '@foundation';

const FeaturedTitle = ({ totalMemes, navigateToMemeProfile }: Props) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: totalMemes < 1 ? 'center' : 'space-between',
      }}
    >
      <View style={styles.titleView}>
        <Image
          source={require('@images/UGCFlow/leaves.webp')}
          style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
        />
        <GradientText style={styles.title} variant="h4">
          Featured Creator
        </GradientText>
        <Image
          source={require('@images/UGCFlow/leaves.webp')}
          style={styles.leaves}
        />
      </View>
      <Show when={totalMemes > 0}>
        <Pressable
          style={[styles.nextButton, { transform: [{ scaleX: -1 }] }]}
          onPress={navigateToMemeProfile}
        >
          <BackWithShaftIcon size={dimensions[4]} />
        </Pressable>
      </Show>
    </View>
  );
};
{
  /*  */
}
export default FeaturedTitle;
