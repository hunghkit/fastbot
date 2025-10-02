import {createSlice, PayloadAction} from '@reduxjs/toolkit';

export type Settings = {
  maxSetting: number;
  highRange: number | undefined;
  lowRange: number | undefined;
  rsi?: number;
  settings: {
    m5: boolean;
    m15: boolean;
    m30: boolean;
    h1: boolean;
    h4: boolean;
    d1: boolean;
  };
};

type rangeSettingsPayload = {
  payload: Partial<Settings>;
};

const slice = createSlice({
  name: 'setting',
  initialState: {
    maxSetting: 2,
    highRange: 30,
    lowRange: 70,
    rsi: 14,
    settings: {
      m5: false,
      m15: false,
      m30: false,
      h1: true,
      h4: true,
      d1: false,
    },
  } as Settings,
  reducers: {
    maxSetting: (state, action: PayloadAction<number>) => {
      state.maxSetting = action.payload;
    },
    rangeSettings: (state, {payload}: rangeSettingsPayload) => {
      state.highRange = payload.highRange;
      state.lowRange = payload.lowRange;
      state.rsi = payload.rsi;
    },
    configSetting: (state, action: PayloadAction<boolean>) => {
      state.settings.m5 = action.payload;
      state.settings.m15 = action.payload;
      state.settings.m30 = action.payload;
      state.settings.h1 = action.payload;
      state.settings.h4 = action.payload;
      state.settings.d1 = action.payload;
    },
    setIndividualSetting: (
      state,
      action: PayloadAction<{
        setting: keyof Settings['settings'];
        value: boolean;
      }>,
    ) => {
      state.settings[action.payload.setting] = action.payload.value;
    },
  },
});

export const {configSetting, maxSetting, setIndividualSetting, rangeSettings} =
  slice.actions;

export default slice.reducer;
