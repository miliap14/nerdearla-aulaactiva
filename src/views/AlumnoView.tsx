import React, { useState, useEffect } from 'react';
import {
  Award,
  User,
  ChevronRight,
  Target,
  Trophy,
  Flame,
  BarChart2,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { Course, EnrichedStudent } from '../App';

interface MicroChallenge {
  day: number;
  title: string;
  description: string;
  xp: number;
}

interface AlumnoViewProps {
  course: Course | null;
  student: EnrichedStudent | undefined;
  courses: Course[];
  selectedCourseId: string | null;
  setSelectedCourseId: React.Dispatch<React.SetStateAction<string | null>>;
  setStudent: (student: EnrichedStudent) => void;
}

const AlumnoView: React.FC<AlumnoViewProps> = ({ course, student, courses, selectedCourseId, setSelectedCourseId, setStudent }) => {
  const [todayChallenge, setTodayChallenge] = useState<MicroChallenge | null>(null);
  const [loading, setLoading] = useState(true);
  const [completionMessage, setCompletionMessage] = useState<string | null>(null);

  useEffect(() => {
    console.log('🔍 AlumnoView - Props recibidas:', {
      student: student,
      course: course,
      selectedCourseId: selectedCourseId
    });

    const fetchTodaysChallenge = async () => {
      setLoading(true);
      console.log('🔄 Buscando micro-challenges desde assignment_decompositions...');

      try {
        const { data: decompositions, error } = await supabase
          .from('assignment_decompositions')
          .select('decomposition_data, status')
          .eq('status', 'published')
          .limit(1);

        if (error) {
          console.error('❌ Error fetching decompositions:', error);
          return;
        }

        console.log('📋 Decompositions encontradas:', decompositions);

        if (decompositions && decompositions.length > 0) {
          const decomposition = decompositions[0];
          console.log('📊 Datos de decomposition:', decomposition.decomposition_data);

          const microChallenges: MicroChallenge[] = decomposition.decomposition_data;

          if (microChallenges && microChallenges.length > 0) {
            const challengeForToday = microChallenges[0];
            console.log('✅ Challenge para hoy:', challengeForToday);
            setTodayChallenge(challengeForToday);
          } else {
            console.log('❌ No hay micro-challenges en los datos');
            setTodayChallenge(null);
          }
        } else {
          console.log('❌ No hay decompositions publicadas');
          setTodayChallenge(null);
        }

      } catch (error) {
        console.error('💥 Error en fetchTodaysChallenge:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTodaysChallenge();
  }, [student]);

  const completeChallenge = async () => {
    // Depuración: Verifica si los datos están disponibles antes de continuar
    console.log('Depurando completeChallenge:', {
      isStudentValid: !!student,
      isChallengeValid: !!todayChallenge,
      studentData: student,
      challengeData: todayChallenge
    });

    if (!todayChallenge || !student) {
      console.log('⛔ La función ha sido abortada porque faltan datos.');
      return;
    }

    try {
      console.log('🎯 Completando challenge:', todayChallenge.title);

      // 1. Guardar progreso
      const { error } = await supabase
        .from('student_progress')
        .insert({
          student_profile_id: student.profile_id,
          challenge_title: todayChallenge.title,
          status: 'completed',
          completed_at: new Date().toISOString(),
          xp_earned: todayChallenge.xp
        });

      if (error) {
        console.warn('⚠️ Error guardando progreso, la tabla puede no existir o haber una restricción:', error);
      }

      // 2. Actualizar XP y racha del perfil del estudiante
      const newXp = (student.xp || 0) + todayChallenge.xp;
      const newStreak = (student.racha || 0) + 1;
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          xp: newXp,
          streak: newStreak
        })
        .eq('id', student.profile_id);

      if (updateError) {
        console.error('❌ Error actualizando perfil:', updateError);
      }

      // 3. Actualizar el estado local del estudiante y mostrar mensaje
      const updatedStudent = {
        ...student,
        xp: newXp,
        racha: newStreak,
      };
      setStudent(updatedStudent);
      setTodayChallenge(null); // Ocultar el desafío actual

      setCompletionMessage(`¡Desafío completado! Has ganado +${todayChallenge.xp} XP`);
      setTimeout(() => setCompletionMessage(null), 3000); // Ocultar el mensaje después de 3 segundos

    } catch (error) {
      console.error('Error completando challenge:', error);
      setCompletionMessage('Ocurrió un error al completar el desafío. Inténtalo de nuevo.');
      setTimeout(() => setCompletionMessage(null), 3000);
    }
  };

  const rachaActual = student?.racha || 0;
  const xpPoints = student?.xp || 0;

  if (loading) {
    return (
      <div className="p-6 bg-white rounded-lg shadow-md max-w-4xl mx-auto my-8">
        <div className="text-center py-8">
          <p className="text-gray-600">Cargando desafíos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-4xl mx-auto my-8">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <User className="text-blue-600" /> Mi Dashboard de Alumno
      </h2>

      {/* Mensaje de confirmación o error */}
      {completionMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded-md" role="alert">
          <p className="font-bold">¡Éxito!</p>
          <p>{completionMessage}</p>
        </div>
      )}

      {/* Debug info */}
      <div className="bg-yellow-50 p-3 rounded mb-4">
        <p className="text-sm text-yellow-800">
          <strong>Debug:</strong> Student: {student ? 'Sí' : 'No'},
          Challenges: {todayChallenge ? 'Encontrado' : 'No encontrado'}
        </p>
      </div>

      <div className="mb-6">
        <label htmlFor="alumno-course-select" className="block text-sm font-medium text-gray-700 mb-2">
          Seleccionar Clase:
        </label>
        <select
          id="alumno-course-select"
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
          value={selectedCourseId || ''}
          onChange={(e) => setSelectedCourseId(e.target.value)}
        >
          {courses.map(c => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {course && (
        <div className="bg-blue-100 p-4 rounded-lg shadow-sm mb-6 text-center">
          <p className="text-lg font-semibold text-blue-800">Clase Seleccionada:</p>
          <p className="text-xl font-bold text-blue-900">{course.name}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-orange-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Flame className="text-orange-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Racha Actual</p>
          <p className="text-2xl font-bold text-orange-800">{rachaActual} días</p>
          {student?.status === 'riesgo' && (
            <span className="mt-2 px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
              ¡En Riesgo!
            </span>
          )}
        </div>
        <div className="bg-purple-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Award className="text-purple-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Puntos de Experiencia (XP)</p>
          <p className="text-2xl font-bold text-purple-800">{xpPoints}</p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg shadow-sm flex flex-col items-center justify-center">
          <Trophy className="text-green-600 mb-2" size={32} />
          <p className="text-sm text-gray-600">Próximo Nivel</p>
          <p className="text-2xl font-bold text-green-800">Nivel 5</p>
        </div>
      </div>

      <div className="student-view">
        {todayChallenge ? (
          <div className="todays-challenge bg-blue-50 p-6 rounded-lg shadow-inner mb-8">
            <h3 className="text-2xl font-semibold text-blue-800 mb-4">Tu desafío de hoy (Día {todayChallenge.day}):</h3>
            <h4 className="text-lg font-medium text-gray-800 mb-2">{todayChallenge.title}</h4>
            <p className="text-gray-600 mb-4">{todayChallenge.description || "Sin descripción adicional"}</p>
            <button
              onClick={completeChallenge}
              className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-200"
            >
              ✓ Completar (+{todayChallenge.xp} XP)
            </button>
          </div>
        ) : (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-600 text-lg">¡No hay desafíos publicados para hoy! 🎉</p>
            <p className="text-sm text-gray-500 mt-2">El profesor aún no ha creado micro-desafíos para este curso.</p>
          </div>
        )}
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
