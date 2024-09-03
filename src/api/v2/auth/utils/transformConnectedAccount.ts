import { ConnectedProfile, ConnectedProfileRaw } from '../../../v1/auth/types';

const transformConnectedAccount = (
  data: ConnectedProfileRaw
): ConnectedProfile => {
  return {
    dob: data.dob_ts ? new Date(data.dob_ts) : new Date(),
    firstName: data.first_name,
    photoUrl: data.photo_url,
    userId: data.user_id,
    userLoginMethod: data.user_login_method,
    activeItems: data.active_items,
    daysDifference: data.days_difference ?? -1,
  };
};

export default transformConnectedAccount;
