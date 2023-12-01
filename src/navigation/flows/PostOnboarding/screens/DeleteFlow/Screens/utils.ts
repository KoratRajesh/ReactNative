import { Alert } from 'react-native';

const showDeleteAlert = ({ onCancel, onDelete }) => {
  Alert.alert(
    'Are you sure you want to delete your account?',
    'If you delete your account, your profile information, matches, and messages will be permanently deleted. This action cannot be undone.',
    [
      {
        onPress: () => {
          onCancel();
        },
        style: 'default',
        text: 'Cancel',
      },
      {
        onPress: () => {
          onDelete();
        },
        style: 'destructive',
        text: 'CANCEL',
        isPreferred: true,
      },
    ]
  );
};

export { showDeleteAlert };
