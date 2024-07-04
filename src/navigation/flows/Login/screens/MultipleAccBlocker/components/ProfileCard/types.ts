export type Props = {
  profile: ConnectedProfile;
};
export type ConnectedProfile = {
  firstName: string;
  age: number;
  userLoginMethod: string;
  photoUrl: string;
  userId: number;
};
