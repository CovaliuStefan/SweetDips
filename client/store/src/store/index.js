import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import storage from 'redux-persist/lib/storage';
import cart from './cartSlice';

// the cart survives a refresh (localStorage), nothing else is saved
const reducer = persistReducer({ key: 'sweetdips', storage, whitelist: ['cart'], version: 1 }, combineReducers({ cart }));

export const store = configureStore({
    reducer,
    middleware: (getDefault) => getDefault({
        serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }),
});
export const persistor = persistStore(store);
