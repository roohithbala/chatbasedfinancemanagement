export type RootStackParamList = {
  index: undefined;
  chat: { id: string };
  register: undefined;
  login: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
