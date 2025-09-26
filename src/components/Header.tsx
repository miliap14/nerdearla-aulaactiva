import React, { useState } from 'react';
import {
  BookOpen,
  BellRing,
  MessageSquareText,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { mockData } from '../data/mockData'; // Keep mockData import for type inference if needed, though actual data comes from session

interface CurrentUser {
  id: string;
  full_name: string;
  avatar_url: string;
  email?: string;
  role: string;
}

const Header: React.FC<{ currentUser: CurrentUser }> = ({ currentUser }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <header className="bg-white shadow-sm p-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <BookOpen className="text-blue-600 h-8 w-8" />
        <h1 className="text-2xl font-bold text-gray-800">Aula Activa</h1>
      </div>
      <div className="hidden md:flex items-center gap-4">
        <div className="flex items-center gap-2">
          <img src={currentUser.avatar_url} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-blue-400" />
          <div>
            <p className="font-semibold text-gray-700">{currentUser.full_name || currentUser.email}</p>
            <p className="text-sm text-gray-500 capitalize">{currentUser.role}</p>
          </div>
        </div>
        <BellRing className="text-gray-600 hover:text-blue-600 cursor-pointer" />
        <MessageSquareText className="text-gray-600 hover:text-blue-600 cursor-pointer" />
        <Settings className="text-gray-600 hover:text-blue-600 cursor-pointer" />
        <button onClick={handleSignOut} className="text-red-500 hover:text-red-700 cursor-pointer" title="Cerrar sesión">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
        </button>
      </div>
      <div className="md:hidden">
        <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-600">
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {isMenuOpen && (
        <div className="absolute top-16 right-4 bg-white shadow-lg rounded-lg p-4 md:hidden flex flex-col gap-4 z-20">
          <div className="flex items-center gap-2">
            <img src={currentUser.avatar_url} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-blue-400" />
            <div>
              <p className="font-semibold text-gray-700">{currentUser.full_name || currentUser.email}</p>
              <p className="text-sm text-gray-500 capitalize">{currentUser.role}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <a href="#" className="flex items-center gap-2 text-gray-700 hover:text-blue-600"><BellRing size={20} /> Notificaciones</a>
            <a href="#" className="flex items-center gap-2 text-gray-700 hover:text-blue-600"><MessageSquareText size={20} /> Mensajes</a>
            <a href="#" className="flex items-center gap-2 text-gray-700 hover:text-blue-600"><Settings size={20} /> Configuración</a>
            <button onClick={handleSignOut} className="flex items-center gap-2 text-red-500 hover:text-red-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg> Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
