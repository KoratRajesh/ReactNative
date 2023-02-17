export interface MessageBaseRaw {
  /** @description Epoch timestamp at which the message was sent by the user. */
  created_at: number;

  /** @description Flag denoting that the message was deleted. */
  is_deleted: boolean;

  /**
   * @description UUID for the message.
   *
   * @remarks Created by backend.
   */
  message_id: number;

  /**
   * @description User ID of the sender.
   *
   * @remarks
   * This can be 0 if the message is sent by Schmooze (in case of auto-drops OR humor
   * match card).
   */
  sender: number;

  /** @description Epoch timestamp at which the message was updated by the user. */
  updated_at: number;
}
