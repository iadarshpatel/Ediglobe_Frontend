import React from 'react';
import ReactDOM from 'react-dom/client';
import AppRoute from './routes/AppRoute';
import './App.css';
import { Provider } from 'react-redux';
import { store, persistor } from './All Components/redux/store'; // Adjust path if needed
import { PersistGate } from 'redux-persist/integration/react';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <AppRoute />
      </PersistGate>
    </Provider>
  </React.StrictMode>
);