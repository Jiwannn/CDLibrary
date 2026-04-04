import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_CDS } from '../data/initialCDs';

let currentUserId = null;

const getKey = (baseKey) => {
  return currentUserId ? `${currentUserId}:${baseKey}` : baseKey;
};

export const StorageService = {
  setUserId(userId) {
    currentUserId = userId;
  },

  async initializeUserData(userId) {
    this.setUserId(userId);
    const cdsKey = getKey('@CDLibrary:cds');
    const existing = await AsyncStorage.getItem(cdsKey);
    if (!existing) {
      await AsyncStorage.setItem(cdsKey, JSON.stringify(INITIAL_CDS));
      await AsyncStorage.setItem(getKey('@CDLibrary:borrowed'), JSON.stringify([]));
      await AsyncStorage.setItem(getKey('@CDLibrary:totalIncome'), '0');
      await AsyncStorage.setItem(getKey('@CDLibrary:totalBorrowed'), '0');
    }
  },

  async getCDs() {
    const data = await AsyncStorage.getItem(getKey('@CDLibrary:cds'));
    return data ? JSON.parse(data) : INITIAL_CDS;
  },

  async saveCDs(cds) {
    await AsyncStorage.setItem(getKey('@CDLibrary:cds'), JSON.stringify(cds));
  },

  async getBorrowed() {
    const data = await AsyncStorage.getItem(getKey('@CDLibrary:borrowed'));
    return data ? JSON.parse(data) : [];
  },

  async saveBorrowed(borrowed) {
    await AsyncStorage.setItem(getKey('@CDLibrary:borrowed'), JSON.stringify(borrowed));
  },

  async getTotalIncome() {
    const data = await AsyncStorage.getItem(getKey('@CDLibrary:totalIncome'));
    return data ? parseFloat(data) : 0;
  },

  async saveTotalIncome(income) {
    await AsyncStorage.setItem(getKey('@CDLibrary:totalIncome'), income.toString());
  },

  async getTotalBorrowed() {
    const data = await AsyncStorage.getItem(getKey('@CDLibrary:totalBorrowed'));
    return data ? parseInt(data) : 0;
  },

  async saveTotalBorrowed(count) {
    await AsyncStorage.setItem(getKey('@CDLibrary:totalBorrowed'), count.toString());
  },
};