import Storage from "expo-sqlite/kv-store";
const key = "sergiyovich-prototype-v1";
export const read = () => Storage.getItemAsync(key);
export const write = (value: string) => Storage.setItemAsync(key, value);
