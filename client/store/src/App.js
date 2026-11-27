import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';

// The home page loads with the app, the other pages when they are first opened.
const Menu = lazy(() => import('./pages/Menu'));
const Builder = lazy(() => import('./pages/Builder'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderDone = lazy(() => import('./pages/OrderDone'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Suspense fallback={<div role="status" aria-label="Se încarcă" style={{ minHeight: '60vh' }} />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/meniu" element={<Menu />} />
            <Route path="/compune" element={<Builder />} />
            <Route path="/comanda" element={<Checkout />} />
            <Route path="/comanda/multumim" element={<OrderDone />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </BrowserRouter>
  );
}
