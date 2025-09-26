import React from 'react';
import {
  Users,
  Activity,
  ShieldAlert,
  GraduationCap,
  Briefcase,
  ChevronRight,
} from 'lucide-react';
import { Course, Student } from '../App'; // Import Course and Student interfaces

interface CoordinadorViewProps {
  students: Student[];
  courses: Course[];
}

const CoordinadorView: React.FC<CoordinadorViewProps> = ({ students, courses }) => {
  // Dynamically generate some simulated data for CoordinatorView
  const numStudents = students.length;
  const numCourses = courses.length;
  const engagementPromedio = Math.floor(Math.random() * (95 - 70 + 1)) + 70; // 70-95%
  const alumnosEnRiesgo = Math.floor(Math.random() * (15 - 5 + 1)) + 5; // 5-15 students
  const celulasActivas = numCourses > 0 ? Math.min(numCourses, 5) : 1; // Max 5 cells, or 1 if no courses

  // Simulate cells based on the number of students and courses
  const simulatedCells = Array.from({ length: celulasActivas }).map((_, index) => ({
    id: `CELULA_${index + 1}`,
    profesor: `Profesor ${String.fromCharCode(65 + index)}`,
    engagement: Math.floor(Math.random() * (100 - 50 + 1)) + 50,
    riesgo: Math.floor(Math.random() * 5),
    status: ['ok', 'alerta', 'riesgo'][Math.floor(Math.random() * 3)],
  }));

  const studentsPerCell = Math.ceil(numStudents / simulatedCells.length);
  const cellsWithStudentCounts = simulatedCells.map((cell, index) => ({
    ...cell,
    studentCount: index < simulatedCells.length - 1 ? studentsPerCell : numStudents - (studentsPerCell * (simulatedCells.length - 1)),
  }));

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-4xl mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <Briefcase className="text-blue-600" /> Dashboard Coordinador
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-blue-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Users className="text-blue-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Alumnos Activos</p>
          <p className="text-2xl font-bold text-blue-800">{numStudents}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Activity className="text-green-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Engagement Promedio</p>
          <p className="text-2xl font-bold text-green-800">{engagementPromedio}%</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <ShieldAlert className="text-yellow-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Alumnos en Riesgo</p>
          <p className="text-2xl font-bold text-yellow-800">{alumnosEnRiesgo}</p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <GraduationCap className="text-purple-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Células Activas</p>
          <p className="text-2xl font-bold text-purple-800">{celulasActivas}</p>
        </div>
      </div>

      <h3 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <Users className="text-gray-600" size={24} /> Gestión de Células
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead>
            <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6">Célula ID</th>
              <th className="py-3 px-6">Profesor</th>
              <th className="py-3 px-6">Alumnos</th> {/* New column for student count */}
              <th className="py-3 px-6">Engagement</th>
              <th className="py-3 px-6">Riesgo</th>
              <th className="py-3 px-6">Estado</th>
              <th className="py-3 px-6">Acciones</th>
            </tr>
          </thead>
          <tbody className="text-gray-700 text-sm font-light">
            {cellsWithStudentCounts.map((celula) => (
              <tr key={celula.id} className="border-b border-gray-200 hover:bg-gray-50">
                <td className="py-3 px-6 whitespace-nowrap font-medium">{celula.id}</td>
                <td className="py-3 px-6">{celula.profesor}</td>
                <td className="py-3 px-6">{celula.studentCount}</td> {/* Display student count */}
                <td className="py-3 px-6">{celula.engagement}%</td>
                <td className="py-3 px-6">{celula.riesgo} alumnos</td>
                <td className="py-3 px-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold
                    ${celula.status === 'ok' ? 'bg-green-200 text-green-800' :
                      celula.status === 'alerta' ? 'bg-yellow-200 text-yellow-800' :
                        'bg-red-200 text-red-800'}`}>
                    {celula.status.toUpperCase()}
                  </span>
                </td>
                <td className="py-3 px-6">
                  <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                    Ver Detalles <ChevronRight size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CoordinadorView;
