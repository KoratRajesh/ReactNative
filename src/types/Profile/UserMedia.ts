type UserMedia = {
  mediaType: string; // remove it
  photoUrl: string;
  publicId?: string;
  externalSource?: string;
  externalId?: string;
  userMediaId: number; // change it to id
};
export default UserMedia;
