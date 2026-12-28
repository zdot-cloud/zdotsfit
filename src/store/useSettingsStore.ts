import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import i18n from '@/i18n';
import type { LanguageCode, ThemeMode, UnitSystem } from '@/types/fitness';

interface SettingsState {
  themeMode: ThemeMode;
  language: LanguageCode;
  units: UnitSystem;
  hydrated: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  setLanguage: (lang: LanguageCode) => void;
  setUnits: (units: UnitSystem) => void;
  setHydrated: (hydrated: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      themeMode: 'dark',
      language: 'en',
      units: 'metric',
      hydrated: false,
      setThemeMode: (themeMode) => set({ themeMode }),
      setLanguage: (language) => {
        void i18n.changeLanguage(language);
        set({ language });
      },
      setUnits: (units) => set({ units }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: 'zdotsfit-settings-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        themeMode: state.themeMode,
        language: state.language,
        units: state.units,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.language) {
          void i18n.changeLanguage(state.language);
        }
        useSettingsStore.getState().setHydrated(true);
      },
    }
  )
);
