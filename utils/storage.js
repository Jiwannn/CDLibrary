import AsyncStorage from '@react-native-async-storage/async-storage';
import { INITIAL_CDS } from '../data/initialCDs';

const KEYS = {
  CDS: '@CDLibrary:cds',
  BORROWED: '@CDLibrary:borrowed',
  TOTAL_INCOME: '@CDLibrary:totalIncome',
  TOTAL_BORROWED: '@CDLibrary:totalBorrowed',
  INITIALIZED: '@CDLibrary:initialized',
};

export const StorageService = {
  async initialize() {
    const initialized = await AsyncStorage.getItem(KEYS.INITIALIZED);
    if (!initialized) {
      await AsyncStorage.setItem(KEYS.CDS, JSON.stringify(INITIAL_CDS));
      await AsyncStorage.setItem(KEYS.BORROWED, JSON.stringify([]));
      await AsyncStorage.setItem(KEYS.TOTAL_INCOME, '0');
      await AsyncStorage.setItem(KEYS.TOTAL_BORROWED, '0');
      await AsyncStorage.setItem(KEYS.INITIALIZED, 'true');
    }
  },

  async getCDs() {
    const data = await AsyncStorage.getItem(KEYS.CDS);
    return data ? JSON.parse(data) : INITIAL_CDS;
  },

  async saveCDs(cds) {
    await AsyncStorage.setItem(KEYS.CDS, JSON.stringify(cds));
  },

  async getBorrowed() {
    const data = await AsyncStorage.getItem(KEYS.BORROWED);
    return data ? JSON.parse(data) : [];
  },

  async saveBorrowed(borrowed) {
    await AsyncStorage.setItem(KEYS.BORROWED, JSON.stringify(borrowed));
  },

  async getTotalIncome() {
    const data = await AsyncStorage.getItem(KEYS.TOTAL_INCOME);
    return data ? parseFloat(data) : 0;
  },

  async saveTotalIncome(income) {
    await AsyncStorage.setItem(KEYS.TOTAL_INCOME, income.toString());
  },

  async getTotalBorrowed() {
    const data = await AsyncStorage.getItem(KEYS.TOTAL_BORROWED);
    return data ? parseInt(data) : 0;
  },

  async saveTotalBorrowed(count) {
    await AsyncStorage.setItem(KEYS.TOTAL_BORROWED, count.toString());
  },

  async resetAll() {
    await AsyncStorage.multiRemove(Object.values(KEYS));
    await this.initialize();
  },
};
