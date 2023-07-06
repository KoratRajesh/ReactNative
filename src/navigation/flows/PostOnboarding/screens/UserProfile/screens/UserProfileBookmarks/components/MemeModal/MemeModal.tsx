import { View, Modal, Pressable } from 'react-native';
import { BlurView } from '@components';
import MemeCard from '../MemeCard';
import type { Props } from './types';
import { styles } from './styles';
import { useMemeShareSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';
import { AnalyticsManager, EventEnum } from '@managers';

const MemeModal = ({ currentBookmark, isModalOpen, closeModal }: Props) => {
  const { showSheet } = useMemeShareSheet();
  const openSheet = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Bookmark,
      eventName: 'Share Post',
    });
    closeModal();
    showSheet(currentBookmark);
  };

  return (
    <Modal transparent visible={isModalOpen} onRequestClose={closeModal}>
      <View style={styles.modalWrapper}>
        <Pressable style={styles.backgroundWrapper} onPress={closeModal}>
          <BlurView style={styles.background} />
        </Pressable>
        <View style={styles.carouselWrapper}>
          <MemeCard
            data={currentBookmark}
            removeBookmark={closeModal}
            onSharePress={openSheet}
          />
        </View>
      </View>
    </Modal>
  );
};

export default MemeModal;
