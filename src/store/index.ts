import {configureStore, combineReducers} from '@reduxjs/toolkit';
import {setupListeners} from '@reduxjs/toolkit/query';
import {persistReducer, persistStore, Storage} from 'redux-persist';
import {MMKV} from 'react-native-mmkv';
import {api} from '../services/api';
import auth from './auth';
import {tickerApi} from '../services/modules/ticker';
import {bingxApi} from '../services/modules/bingx';
import exchange from './exchange';
import setting from './setting';
import modal from './modal';
import modalFail from './modalFail';
import logged from './login';
import ccxt from './ccxt';
import botSettings from './botSettings';
import botManagement from './botManagement';
import botLogs from './botLogs';
import multiExchangeData from './multiExchangeData';
import symbolSettings from './symbolSettings';
import exchangeData from './exchangeData';
import scan from './scan';

const reducers = combineReducers({
  [api.reducerPath]: api.reducer,
  auth,
  [tickerApi.reducerPath]: tickerApi.reducer,
  exchange,
  setting,
  [bingxApi.reducerPath]: bingxApi.reducer,
  modal,
  modalFail,
  logged,
  ccxt,
  botSettings,
  botManagement,
  botLogs,
  multiExchangeData,
  symbolSettings,
  exchangeData,
  scan,
});

const storage = new MMKV();
export const reduxStorage: Storage = {
  setItem: (key, value) => {
    storage.set(key, value);
    return Promise.resolve(true);
  },
  getItem: key => {
    const value = storage.getString(key);
    return Promise.resolve(value);
  },
  removeItem: key => {
    storage.delete(key);
    return Promise.resolve();
  },
};

export type RootState = ReturnType<typeof store.getState>;

const persistConfig = {
  key: 'root',
  storage: reduxStorage,
  whitelist: [
    'auth',
    'exchange',
    'setting',
    'logged',
    'ccxt',
    'botSettings',
    'botManagement',
    'botLogs',
    'multiExchangeData',
    'symbolSettings',
    'exchangeData',
    'scan',
  ],
};

const persistedReducer = persistReducer(persistConfig, reducers);

const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware => {
    const middlewares = getDefaultMiddleware({
      immutableCheck: false,
      serializableCheck: false,
    }).concat(api.middleware, tickerApi.middleware, bingxApi.middleware);

    return middlewares;
  },
});

const persistor = persistStore(store);

setupListeners(store.dispatch);

export {store, persistor};
