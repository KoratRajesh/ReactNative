import { useRef } from 'react';
import { Image, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { BottomSheet, BottomSheetRef, Button, StyledText } from '@components';
import BottomSheetContent from './BottomSheetContent';

import { useQueryClient } from '@providers';

import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { colors } from '@foundation';

const ExhaustedMatchCard = () => {
  const title = 'You ran out of people';
  const description =
    'Fewer people in your preferred setting. Turn on the switch to discover more people';

  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const openSheet = () => {
    if (bottomSheetRef.current) {
      bottomSheetRef.current.present();
    }
  };

  const queryClient = useQueryClient();
  const refetchMatches = () => {
    queryClient.invalidateQueries({
      exact: true,
      queryKey: QueryKeyGenerator.MatchUsers(),
    });
  };

  return (
    <>
      <LinearGradient
        colors={[colors.black, colors.darkBlueLight]}
        style={styles.wrapper}
      >
        <View style={styles.contentWrapper}>
          <StyledText style={styles.title} variant="h2">
            {title}
          </StyledText>
          <View style={styles.descriptionWrapper}>
            <Image
              source={require('@images/match-recommendation-screen/globe.webp')}
              style={styles.image}
            />
            <StyledText style={styles.description} variant="b2-m">
              {description}
            </StyledText>
          </View>
        </View>

        <Button
          colorScheme="yellow"
          label="Change preferences"
          variant="primary"
          onPress={openSheet}
        />
      </LinearGradient>

      {/* TODO: Refetch matches on preference update. */}
      <BottomSheet ref={bottomSheetRef} onDismiss={refetchMatches}>
        <BottomSheetContent />
      </BottomSheet>
    </>
  );
};

export default ExhaustedMatchCard;
