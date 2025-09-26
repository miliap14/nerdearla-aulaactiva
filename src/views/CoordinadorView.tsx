import React, { useState, useEffect } from 'react';
import {
  Users,
  Activity,
  ShieldAlert,
  GraduationCap,
  Briefcase,
  ChevronRight,
  UserCog, // New icon for user management
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient'; // Import supabase
import { Course, EnrichedStudent, SupabaseProfile } from '../App'; // Import Course, EnrichedStudent, SupabaseProfile interfaces

interface CoordinadorViewProps {
  students: EnrichedStudent[];
  courses: Course[];
}

const CoordinadorView: React.FC<CoordinadorViewProps> = ({ students, courses }) => {
  const [profiles, setProfiles] = useState<SupabaseProfile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);

  useEffect(() => {
    const fetchProfiles = async () => {
      setLoadingProfiles(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('id, updated_at, full_name, avatar_url, system_role, streak, xp');

      if (error) {
        console.error("Error fetching profiles:", error);
      } else {
        setProfiles(data as SupabaseProfile[]);
      }
      setLoadingProfiles(false);
    };

    fetchProfiles();
  }, []);

  const handleRoleChange = async (profileId: string, newRole: 'alumno' | 'profesor' | 'coordinador') => {
    const { error } = await supabase
      .from('profiles')
      .update({ system_role: newRole })
      .eq('id', profileId);

    if (error) {
      console.error("Error updating role:", error);
    } else {
      setProfiles(prevProfiles =>
        prevProfiles.map(profile =>
          profile.id === profileId ? { ...profile, system_role: newRole } : profile
        )
      );
    }
  };

  // --- Dashboard Metrics ---
  const numStudents = students.length;
  const alumnosEnRiesgo = students.filter(s => s.status === 'riesgo').length;
  const numCourses = courses.length; // Use numCourses for "Células Activas" as per user feedback

  const totalXp = students.reduce((sum, s) => sum + s.xp, 0);
  const engagementPromedio = numStudents > 0 ? Math.round((totalXp / (numStudents * 1000)) * 100) : 0; // Assuming max 1000 XP per student for 100% engagement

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
          <p className="text-sm text-gray-600">Clases Activas</p>
          <p className="text-2xl font-bold text-purple-800">{numCourses}</p>
        </div>
      </div>

      <h3 className="text-2xl font-semibold text-gray-700 mb-4 flex items-center gap-2">
        <GraduationCap className="text-gray-600" size={24} /> Gestión de Clases
      </h3>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 rounded-lg">
          <thead>
            <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6">Nombre de la Clase</th>
              <th className="py-3 px-6">Sección</th>
              <th className="py-3 px-6">Profesor</th>
              <th className="py-3 px-6">Alumnos</th>
              <th className="py-3 px-6">Alumnos en Riesgo</th>
              <th className="py-3 px-6">Engagement Promedio</th>
              <th className="py-3 px-6">Estado</th>
              <th className="py-3 px-6">Acciones</th>
            </tr>
          </thead>
          <tbody className="text-gray-700 text-sm font-light">
            {courses.map((course) => {
              const studentsInCourse = students.filter(s => s.courseId === course.id);
              const teacherProfile = profiles.find(p => p.id === course.teacherGroupEmail); // Assuming teacherGroupEmail can be used to find teacher profile

              const courseStudentCount = studentsInCourse.length;
              const courseAlumnosEnRiesgo = studentsInCourse.filter(s => s.status === 'riesgo').length;
              const courseTotalXp = studentsInCourse.reduce((sum, s) => sum + s.xp, 0);
              const courseEngagement = courseStudentCount > 0 ? Math.round((courseTotalXp / (courseStudentCount * 1000)) * 100) : 0;

              let courseStatus: 'ok' | 'alerta' | 'riesgo' = 'ok';
              if (courseAlumnosEnRiesgo > 0) {
                courseStatus = 'riesgo';
              } else if (studentsInCourse.some(s => s.status === 'alerta')) {
                courseStatus = 'alerta';
              }

              return (
                <tr key={course.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6 whitespace-nowrap font-medium">{course.name}</td>
                  <td className="py-3 px-6">{course.section}</td>
                  <td className="py-3 px-6">{teacherProfile?.full_name || 'N/A'}</td>
                  <td className="py-3 px-6">{courseStudentCount}</td>
                  <td className="py-3 px-6">{courseAlumnosEnRiesgo} alumnos</td>
                  <td className="py-3 px-6">{courseEngagement}%</td>
                  <td className="py-3 px-6">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold
                      ${courseStatus === 'ok' ? 'bg-green-200 text-green-800' :
                        courseStatus === 'alerta' ? 'bg-yellow-200 text-yellow-800' :
                          'bg-red-200 text-red-800'}`}>
                      {courseStatus.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-6">
                    <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1">
                      Ver Detalles <ChevronRight size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h3 className="text-2xl font-semibold text-gray-700 mb-4 mt-8 flex items-center gap-2">
        <UserCog className="text-gray-600" size={24} /> Gestión de Usuarios
      </h3>
      {loadingProfiles ? (
        <p className="text-gray-600">Cargando perfiles de usuario...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead>
              <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm leading-normal">
                <th className="py-3 px-6">Nombre Completo</th>
                <th className="py-3 px-6">Email</th>
                <th className="py-3 px-6">Rol del Sistema</th>
                <th className="py-3 px-6">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-gray-700 text-sm font-light">
              {profiles.map((profile) => (
                <tr key={profile.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-3 px-6 whitespace-nowrap font-medium">{profile.full_name}</td>
                  <td className="py-3 px-6">{profile.email}</td>
                  <td className="py-3 px-6">{profile.system_role}</td>
                  <td className="py-3 px-6">
                    <select
                      value={profile.system_role}
                      onChange={(e) => handleRoleChange(profile.id, e.target.value as 'alumno' | 'profesor' | 'coordinador')}
                      className="p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="alumno">Alumno</option>
                      <option value="profesor">Profesor</option>
                      <option value="coordinador">Coordinador</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CoordinadorView;
