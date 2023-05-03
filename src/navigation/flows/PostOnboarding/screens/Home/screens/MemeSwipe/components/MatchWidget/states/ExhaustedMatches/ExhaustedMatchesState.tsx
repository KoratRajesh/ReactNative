import { Image } from 'react-native';

import { Show, StyledText } from '@components';

import { useSwipeableContent } from '@hooks';

import styles from './styles';

const ExhaustedMatchesState = () => {
  const { data, isFetching } = useSwipeableContent();
  const isMemeSuggestionExhausted = isFetching
    ? false
    : data?.queue.length === 0 && data.isFinalSuggestion;

  return (
    <>
      <Show
        when={isMemeSuggestionExhausted}
        fallback={
          <StyledText style={styles.text} variant="b2-m">
            You’re all out of matchrecs for today!
          </StyledText>
        }
      >
        <StyledText style={styles.text} variant="b2-m">
          Swipe again tomorrow at 12 AM for more matchrecs
        </StyledText>
      </Show>
      <Image
        source={require('@images/meme-swipe-screen/cloud-icon.webp')}
        style={styles.icon}
      />
    </>
  );
};

export default ExhaustedMatchesState;
