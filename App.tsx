import 'react-native-gesture-handler';
import React from 'react';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import MainNavigation from './src/nav/MainNavigation';
import './src/i18n';
import {PersistGate} from 'redux-persist/integration/react';
import {persistor, store} from './src/store';
import {Provider} from 'react-redux';
import Toast from 'react-native-toast-message';
import {scaleH} from './src/utils/dimensions';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import SuccessModal from './src/components/Modal/SuccessModal';

const App = () => (
  <>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SafeAreaProvider>
          <GestureHandlerRootView style={{flex: 1}}>
            <MainNavigation />
          </GestureHandlerRootView>
        </SafeAreaProvider>
      </PersistGate>
      <SuccessModal />
    </Provider>
    <Toast topOffset={50 * scaleH} />
  </>
);

export default App;
