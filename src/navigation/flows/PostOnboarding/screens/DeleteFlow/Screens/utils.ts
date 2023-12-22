import { AnalyticsManager, EventEnum } from '@managers';
import { Alert } from 'react-native';

const showDeleteAlert = ({ onCancel, onDelete }) => {
  Alert.alert(
    'Are you sure you want to delete your account?',
    'If you delete your account, your profile information, matches, and messages will be permanently deleted. This action cannot be undone.',
    [
      {
        onPress: () => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.DeleteAccountPopUp,
            eventName: 'Cancel Button',
          });
          onCancel();
        },
        style: 'default',
        text: 'Cancel',
      },
      {
        onPress: () => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.DeleteAccountPopUp,
            eventName: 'Delete Button',
          });
          onDelete();
        },
        style: 'destructive',
        text: 'Delete',
        isPreferred: true,
      },
    ]
  );
};

export { showDeleteAlert };
