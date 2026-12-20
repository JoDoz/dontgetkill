/**
 * Wire-level payload shapes. Colyseus Schema classes live on the server so this
 * package stays framework-neutral.
 */
export type ReadyPayload = {
  ready: boolean;
};

export type JoinOptions = {
  name: string;
};
