import React from 'react';
import {
  Award,
  User,
  ChevronRight,
  Target,
  Trophy,
  Flame,
  BarChart2,
} from 'lucide-react';
import { Course, EnrichedStudent } from '../App'; // Import Course and EnrichedStudent interfaces

interface AlumnoViewProps {
  course: Course | null;
  student: EnrichedStudent | undefined;
}

const AlumnoView: React.FC<AlumnoViewProps> = ({ course, student }) => {
  // Use student's real gamification data, or defaults if student is undefined
  const rachaActual = student?.racha || 0;
  const xpPoints = student?.xp || 0;
  const microDesafioTitulo = student?.currentMicroChallenge?.titulo || "No hay micro-desafío disponible.";
  const microDesafioTareaPadre = student?.currentMicroChallenge?.tareaPadre || "N/A";
  const microDesafioXp = student?.currentMicroChallenge?.xp || 0;

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-4xl mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <User className="text-blue-600" /> Mi Dashboard de Alumno
      </h2>

      {course && (
        <div className="bg-blue-100 p-4 rounded-lg shadow-sm mb-6 text-center">
          <p className="text-lg font-semibold text-blue-800">Curso Actual:</p>
          <p className="text-xl font-bold text-blue-900">{course.name}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-orange-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Flame className="text-orange-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Racha Actual</p>
          <p className="text-2xl font-bold text-orange-800">{rachaActual} días</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Award className="text-purple-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Puntos de Experiencia (XP)</p>
          <p className="text-2xl font-bold text-purple-800">{xpPoints}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Trophy className="text-green-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Próximo Nivel</p>
          <p className="text-2xl font-bold text-green-800">Nivel 5</p> {/* Hardcoded for now */}
        </div>
      </div>

      <div className="bg-blue-50 p-6 rounded-lg shadow-inner mb-8">
        <h3 className="text-2xl font-semibold text-blue-800 mb-4 flex items-center gap-2">
          <Target className="text-blue-600" /> Micro-desafío de Hoy
        </h3>
        <p className="text-lg font-medium text-gray-800 mb-2">{microDesafioTitulo}</p>
        <p className="text-gray-600 mb-4">
          Tarea Padre: <span className="font-semibold">{microDesafioTareaPadre}</span>
        </p>
        <div className="flex items-center justify-between bg-blue-100 p-3 rounded-lg mb-4">
          <span className="text-blue-700 font-semibold flex items-center gap-1">
            <Award size={20} /> Ganas {microDesafioXp} XP
          </span>
          <span className="text-blue-700 font-semibold flex items-center gap-1">
            <Flame size={20} /> Mantén tu racha
          </span>
        </div>
        <button className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
          Comenzar Desafío <ChevronRight size={20} />
        </button>
      </div>

      <div className="bg-gray-50 p-6 rounded-lg shadow-inner">
        <h3 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center gap-2">
          <BarChart2 className="text-gray-600" /> Mi Progreso General
        </h3>
        <p className="text-gray-600">Aquí se mostraría un gráfico de progreso, historial de XP y rachas.</p>
        <div className="h-48 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500 mt-4">
          [Gráfico de Progreso Placeholder]
        </div>
      </div>
    </div>
  );
};

export default AlumnoView;
