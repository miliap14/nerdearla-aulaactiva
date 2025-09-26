import React, { useState, useEffect } from 'react';
import Header from './components/Header.tsx';
import RoleTabs from './components/RoleTabs.tsx';
import CoordinadorView from './views/CoordinadorView.tsx';
import ProfesorView from './views/ProfesorView.tsx';
import AlumnoView from './views/AlumnoView.tsx';
import { mockData } from './data/mockData.ts';
import { supabase } from './lib/supabaseClient.ts';
import { Session, User } from '@supabase/supabase-js';

interface CurrentUser {
  id: string;
  full_name: string;
  avatar_url: string;
  email?: string;
  role: string;
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [activeRole, setActiveRole] = useState('alumno'); // Default to 'alumno' as per prompt
  const [appData, setAppData] = useState(mockData); // Still using mockData for content
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchUserProfile(session.user);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchUserProfile(session.user);
      } else {
        setCurrentUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (user: User) => {
    setLoading(true);
    // Usamos los metadatos del usuario de Google directamente por ahora
    const userProfile: CurrentUser = {
        id: user.id,
        full_name: user.user_metadata.full_name || user.email || 'Usuario',
        avatar_url: user.user_metadata.avatar_url || 'https://placehold.co/100x100/E2E8F0/4A5568?text=U',
        email: user.email,
        // TODO: El rol debería venir de nuestra tabla 'profiles' en el futuro
        role: 'profesor' // Hardcoded to 'profesor' as per prompt
    };
    setCurrentUser(userProfile);
    setActiveRole(userProfile.role);
    setAppData(mockData); // Cargar datos mock por ahora
    setLoading(false);
  };

  const handleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        scopes: 'https://www.googleapis.com/auth/classroom.courses.readonly https://www.googleapis.com/auth/classroom.rosters.readonly https://www.googleapis.com/auth/classroom.coursework.me.readonly https://www.googleapis.com/auth/calendar.events.readonly'
      }
    });
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen bg-gray-100"><p className="text-gray-600">Cargando...</p></div>;
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center p-8 bg-white shadow-lg rounded-xl">
          <img src="https://www.semillerodigital.org/images/logo-semillero-digital.png" alt="Logo" className="mx-auto h-16 mb-4"/>
          <h1 className="text-2xl font-bold mb-2 text-gray-800">Bienvenido a Aula Activa</h1>
          <p className="text-gray-600 mb-6">Inicia sesión para continuar.</p>
          <button onClick={handleSignIn} className="bg-blue-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-blue-700 transition">
            Iniciar Sesión con Google
          </button>
        </div>
      </div>
    );
  }

  const renderView = () => {
    if (!appData) return null; // Should not happen if loading is handled
    switch (activeRole) {
      case 'coordinador': return <CoordinadorView data={appData.coordinadorData} />;
      case 'profesor': return <ProfesorView data={appData.celula} />;
      case 'alumno': return <AlumnoView data={appData.alumnoData} />;
      default: return <div className="p-8 text-center text-red-500">Rol no reconocido.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {currentUser && <Header currentUser={currentUser} />}
      <RoleTabs activeRole={activeRole} setActiveRole={setActiveRole} />
      <main className="container mx-auto px-4 py-6">
        {renderView()}
      </main>
    </div>
  );
}
