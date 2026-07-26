import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute, { PublicOnlyRoute } from './components/routing/ProtectedRoute';
import ErrorBoundary from './components/feedback/ErrorBoundary';
import BootScreen from './components/feedback/BootScreen';
import ScrollToTop from './components/routing/ScrollToTop';
import Layout from './components/layout/Layout';

/**
 * Todas as páginas entram por React.lazy.
 *
 * Antes o bundle era único: quem abria a tela de login baixava também os
 * ~39 KB de dados da timeline, o Swiper inteiro e o código de todas as
 * outras telas. Agora cada rota vira um chunk separado, buscado só quando
 * a pessoa navega até ela.
 *
 * O ganho é maior na Story (a maior página do projeto) e na Edits, que
 * carrega o Swiper.
 */
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Wallpapers = lazy(() => import('./pages/Wallpapers'));
const Story = lazy(() => import('./pages/Story'));
const Edits = lazy(() => import('./pages/Edits'));
const Community = lazy(() => import('./pages/Community'));
const Contact = lazy(() => import('./pages/Contact'));
const Profile = lazy(() => import('./pages/Profile'));
const NotFound = lazy(() => import('./pages/NotFound'));

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ScrollToTop />
          <Suspense fallback={<BootScreen label="Carregando módulo" />}>
            <Routes>
              {/* Públicas — redirecionam para dentro se já houver sessão. */}
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <Login />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <Register />
                  </PublicOnlyRoute>
                }
              />

              {/* Privadas — compartilham o Layout (header + fundo). */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Layout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Home />} />
                <Route path="wallpapers" element={<Wallpapers />} />
                <Route path="story" element={<Story />} />
                <Route path="edits" element={<Edits />} />
                <Route path="community" element={<Community />} />
                <Route path="contact" element={<Contact />} />
                <Route path="profile" element={<Profile />} />
                {/* 404 dentro do layout: mantém a navegação disponível para
                    a pessoa se recuperar, em vez de jogá-la numa tela nua. */}
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
