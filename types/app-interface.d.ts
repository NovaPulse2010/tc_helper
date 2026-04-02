interface Window {
  AppInterface?: {
    callFlutter: (method: string, params: Record<string, any>) => Promise<any>;
    getChannelID?: () => string;
    getChannelName?: () => string;
    getStationID?: () => string;
    getStationName?: () => string;
  };
}
