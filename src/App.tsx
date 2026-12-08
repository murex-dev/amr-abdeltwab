import { Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import SeriesDetail from './pages/SeriesDetail';
import About from './pages/About';
import Achievements from './pages/Achievements';
import Accounting from './pages/Accounting';
import Suggestions from './pages/Suggestions';
import Login from './pages/Login';
import Setup from './pages/Setup';
import { isConfigured } from './lib/supabase';

export default function App() {
  // Without Supabase settings the site shows the setup screen
  // instead of crashing — the same "never crash on boot" rule as MuRex.
  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Setup />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/series/:slug" element={<SeriesDetail />} />
          <Route path="/about" element={<About />} />
          <Route path="/achievements" element={<Achievements />} />
          <Route path="/accounting" element={<Accounting />} />
          <Route path="/suggestions" element={<Suggestions />} />
          <Route path="/login" element={<Login />} />
          <Route path="/setup" element={<Setup />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
