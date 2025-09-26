import React, { useState } from 'react';
import {
  Users,
  AlertTriangle,
  CheckCircle,
  User,
  ChevronRight,
  Target,
  Flame,
  Lightbulb,
  Zap,
} from 'lucide-react';
import { generateMicroChallenges } from '../lib/geminiClient';
import { Course, EnrichedStudent } from '../App'; // Import Course and EnrichedStudent interfaces

interface ProfesorViewProps {
  students: EnrichedStudent[];
  courses: Course[];
  selectedCourseId: string | null;
  setSelectedCourseId: React.Dispatch<React.SetStateAction<string | null>>;
}

const ProfesorView: React.FC<ProfesorViewProps> = ({ students, courses, selectedCourseId, setSelectedCourseId }) => {
  const [selectedTask, setSelectedTask] = useState('tarea_final');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedChallenges, setGeneratedChallenges] = useState<Array<{ titulo: string; xp: number }>>([]);

  // Filter students based on selected course
  const filteredStudents = selectedCourseId
    ? students.filter(student => student.courseId === selectedCourseId)
    : students;

  // Get the selected course name for the dashboard title
  const selectedCourse = courses.find(course => course.id === selectedCourseId);
  const cellName = selectedCourse ? selectedCourse.name : 'Todas las Clases';

  const handleGenerateChallenges = async () => {
    setIsGenerating(true);
    setGeneratedChallenges([]);
    const taskDetails = {
      title: '[M3] Tarea Final: Plan de Marketing',
      description: 'Crear un plan de marketing completo para una ONG ficticia, incluyendo análisis de mercado, público objetivo, estrategias de contenido y presupuesto.'
    };
    const challenges = await generateMicroChallenges(taskDetails.title, taskDetails.description);
    setGeneratedChallenges(challenges);
    setIsGenerating(false);
  };

  // Calculate stats based on the filtered students
  const totalAlumnos = filteredStudents.length;
  const alumnosOk = filteredStudents.filter(a => a.status === 'ok').length;
  const alumnosAlerta = filteredStudents.filter(a => a.status === 'alerta').length;
  const alumnosRiesgo = filteredStudents.filter(a => a.status === 'riesgo').length;

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-4xl mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Users className="text-blue-600" /> Dashboard Profesor - {cellName}
      </h2>

      <div className="mb-6">
        <label htmlFor="course-select" className="block text-sm font-medium text-gray-700 mb-2">
          Seleccionar Clase:
        </label>
        <select
          id="course-select"
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          value={selectedCourseId || ''}
          onChange={(e) => setSelectedCourseId(e.target.value)}
        >
          <option value="">Todas las Clases</option>
          {courses.map(course => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Users className="text-blue-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Total Alumnos</p>
          <p className="text-2xl font-bold text-blue-800">{totalAlumnos}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <CheckCircle className="text-green-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Alumnos OK</p>
          <p className="text-2xl font-bold text-green-800">{alumnosOk}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <AlertTriangle className="text-yellow-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Alumnos en Alerta</p>
          <p className="text-2xl font-bold text-yellow-800">{alumnosAlerta}</p>
        </div>
        <div className="bg-red-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Zap className="text-red-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Alumnos en Riesgo</p>
          <p className="text-2xl font-bold text-red-800">{alumnosRiesgo}</p>
        </div>
      </div>

      <h3 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <User className="text-gray-600" size={24} /> Alumnos de la Clase Seleccionada
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead>
            <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6">Nombre</th>
              <th className="py-3 px-6">Estado</th>
              <th className="py-3 px-6">Racha</th>
              <th className="py-3 px-6">Progreso</th>
              <th className="py-3 px-6">Última Act.</th>
              <th className="py-3 px-6">Acciones</th>
            </tr>
          </thead>
          <tbody className="text-gray-700 text-sm font-light">
            {filteredStudents.map((alumno) => (
              <tr key={alumno.profile.id} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-3 px-6 whitespace-nowrap font-medium">{alumno.profile.name.fullName}</td>
                <td className="py-3 px-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold
                    ${alumno.status === 'ok' ? 'bg-green-200 text-green-800' :
                      alumno.status === 'alerta' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-red-200 text-red-800'}`}>
                    {alumno.status.toUpperCase()}
                  </span>
                </td>
                <td className="py-3 px-6 flex items-center gap-1">
                  <Flame size={16} className="text-orange-500" /> {alumno.racha} días
                </td>
                <td className="py-3 px-6">
                  <div className="w-24 bg-gray-200 rounded-full h-2.5">
                    <div
                      className="bg-blue-600 h-2.5 rounded-full"
                      style={{ width: `${alumno.progreso}%` }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500">{alumno.progreso}%</span>
                </td>
                <td className="py-3 px-6">{alumno.ultima_act}</td>
                <td className="py-3 px-6">
                  <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                    Ver Perfil <ChevronRight size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 p-6 bg-blue-50 rounded-lg shadow-inner">
        <h3 className="text-2xl font-semibold text-blue-800 mb-4 flex items-center gap-2">
          <Lightbulb className="text-blue-600" /> Generador de Micro-desafíos (IA)
        </h3>
        <p className="text-gray-700 mb-4">
          Selecciona una tarea grande de Google Classroom y nuestra IA la desglosará en micro-desafíos diarios para tus alumnos.
        </p>
        <div className="flex flex-col md:flex-row gap-4">
          <select
            className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
            value={selectedTask}
            onChange={(e) => setSelectedTask(e.target.value)}
          >
            <option value="tarea_final">[M3] Tarea Final: Plan de Marketing</option>
            <option value="tarea_2">[M2] Análisis de Competencia</option>
            <option value="tarea_1">[M1] Introducción al Marketing Digital</option>
          </select>
          <button
            onClick={handleGenerateChallenges}
            disabled={isGenerating}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:bg-gray-400"
          >
            {isGenerating ? 'Generando...' : 'Generar Desafíos'} <Target size={20} />
          </button>
        </div>

        {generatedChallenges.length > 0 && (
          <div className="mt-6 border-t pt-4">
            <h4 className="font-semibold mb-2 text-gray-700">Desafíos Sugeridos:</h4>
            <ul className="list-disc list-inside space-y-2 text-sm text-gray-600">
              {generatedChallenges.map((challenge, index) => (
                <li key={index}>{challenge.titulo} ({challenge.xp} XP)</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfesorView;
