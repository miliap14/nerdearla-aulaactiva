import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import Header from './components/Header.tsx';
import RoleTabs from './components/RoleTabs.tsx';
import CoordinadorView from './views/CoordinadorView.tsx';
import ProfesorView from './views/ProfesorView.tsx';
import AlumnoView from './views/AlumnoView.tsx';
import { supabase } from './lib/supabaseClient.ts';
import { Session, User } from '@supabase/supabase-js';

// --- INTERFACES ---
interface CurrentUser {
  id: string;
  full_name: string;
  avatar_url: string;
  email?: string;
  role: string;
}

export interface Course {
  id: string;
  name: string;
  section: string;
  descriptionHeading: string;
  room: string;
  courseState: string;
  alternateLink: string;
  teacherGroupEmail: string;
  courseGroupEmail: string;
  guardiansEnabled: boolean;
  calendarId: string;
}

export interface Student {
  userId: string;
  profile: {
    id: string;
    name: {
      givenName: string;
      familyName: string;
      fullName: string;
    };
    emailAddress: string;
    photoUrl: string;
    permissions: Array<{
      permission: string;
    }>;
  };
  courseId: string;
}

export interface SupabaseProfile {
  id: string;
  updated_at: string;
  full_name: string;
  avatar_url: string;
  email: string;
  system_role: 'alumno' | 'profesor' | 'coordinador';
  streak: number;
  xp: number;
}

export interface SupabaseCourse { id: string; name: string; description: string; }
export interface SupabaseAssignment { id: string; course_id: string; title: string; description: string; }
export interface SupabaseMicroChallenge { id: number; assignment_id: string; title: string; xp: number; created_at: string; }
export interface SupabaseCelula { id: number; course_id: string; teacher_id: string | null; name: string; }
export interface SupabaseCourseMember { id: number; profile_id: string; course_id: string; course_role: 'student' | 'teacher'; celula_id: number | null; }
export interface SupabaseStudentProgress { id: number; student_profile_id: string; challenge_id: number; completed_at: string | null; status: 'pending' | 'completed'; }
export interface EnrichedStudent extends Student {
  profile_id: string;
  system_role: 'alumno' | 'profesor' | 'coordinador';
  status: 'ok' | 'alerta' | 'riesgo';
  racha: number;
  progreso: number;
  ultima_act: string;
  xp: number;
  currentMicroChallenge?: { titulo: string; tareaPadre: string; xp: number; };
}

// --- COMPONENTE APP ---
export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [activeRole, setActiveRole] = useState('alumno');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedAlumnoCourseId, setSelectedAlumnoCourseId] = useState<string | null>(null);

  // --- FUNCIÓN MEJORADA PARA OBTENER/CREAR PERFIL ---
  const fetchUserProfile = async (user: User): Promise<CurrentUser> => {
    try {
      // 1. Intentar obtener el perfil existente
      const { data: existingProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url, email, system_role')
        .eq('id', user.id)
        .maybeSingle();

      if (fetchError) {
        console.error("Error fetching profile:", fetchError);
      }

      // 2. Si el perfil existe, retornarlo
      if (existingProfile) {
        return {
          id: existingProfile.id,
          full_name: existingProfile.full_name || 'Usuario',
          avatar_url: existingProfile.avatar_url || 'https://placehold.co/100x100/E2E8F0/4A5568?text=U',
          email: existingProfile.email,
          role: existingProfile.system_role,
        };
      }

      // 3. Si no existe, crear nuevo perfil
      console.log('🆕 Creando nuevo perfil para usuario:', user.email);

      const userMetadata = user.user_metadata || {};
      const newProfileData = {
        id: user.id,
        full_name: userMetadata.full_name || userMetadata.name || user.email?.split('@')[0] || 'Usuario',
        avatar_url: userMetadata.avatar_url || userMetadata.picture || null,
        email: user.email,
        system_role: 'alumno' as const,
        streak: 0,
        xp: 0,
        updated_at: new Date().toISOString()
      };

      const { data: createdProfile, error: insertError } = await supabase
        .from('profiles')
        .insert(newProfileData)
        .select()
        .single();

      if (insertError) {
        // Si hay conflicto (perfil creado concurrentemente), intentar obtenerlo de nuevo
        if (insertError.code === '23505') {
          console.log('⚠️ Perfil fue creado concurrentemente, obteniendo...');
          const { data: retryProfile } = await supabase
            .from('profiles')
            .select('id, full_name, avatar_url, email, system_role')
            .eq('id', user.id)
            .single();

          if (retryProfile) {
            return {
              id: retryProfile.id,
              full_name: retryProfile.full_name || 'Usuario',
              avatar_url: retryProfile.avatar_url || 'https://placehold.co/100x100/E2E8F0/4A5568?text=U',
              email: retryProfile.email,
              role: retryProfile.system_role,
            };
          }
        }
        throw insertError;
      }

      // 4. Retornar perfil creado exitosamente
      console.log('✅ Perfil creado exitosamente para:', user.email);
      return {
        id: createdProfile.id,
        full_name: createdProfile.full_name || 'Usuario',
        avatar_url: createdProfile.avatar_url || 'https://placehold.co/100x100/E2E8F0/4A5568?text=U',
        email: createdProfile.email,
        role: createdProfile.system_role,
      };

    } catch (error) {
      console.error("❌ Error crítico en fetchUserProfile:", error);

      // 5. Fallback seguro para no romper la aplicación
      return {
        id: user.id,
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Usuario',
        avatar_url: user.user_metadata?.avatar_url || 'https://placehold.co/100x100/E2E8F0/4A5568?text=U',
        email: user.email,
        role: 'alumno',
      };
    }
  };

  // --- HOOK PRINCIPAL PARA MANEJAR AUTENTICACIÓN Y CARGA DE DATOS ---
  useEffect(() => {
    // 1. Revisa la sesión activa al cargar la app
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    // 2. Escucha cambios en el estado de autenticación (login/logout)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const { data: initialData, isLoading: loading } = useQuery({
    queryKey: ['initialData', session?.user.id],
    queryFn: async () => {
      if (!session) return null;
      const userProfile = await fetchUserProfile(session.user);
      if (!session.provider_token) return { userProfile, courses: [], students: [], assignments: [] };
      const { courses, students, assignments } = await fetchClassroomData(session.provider_token);
      const enrichedStudents = await fetchSupabaseGamificationData(students);
      return { userProfile, courses, students: enrichedStudents, assignments };
    },
    enabled: !!session,
    refetchOnWindowFocus: false, // Evita recargar al cambiar de pestaña
  });

  useEffect(() => {
    if (initialData) {
      const { userProfile, courses, students } = initialData;
      setCurrentUser(userProfile);
      setActiveRole(userProfile.role);

      const professorCourses = courses.filter(course => course.teacherGroupEmail);
      const studentCourses = courses.filter(course => !course.teacherGroupEmail);

      if (professorCourses.length > 0) setSelectedCourseId(professorCourses[0].id);
      if (studentCourses.length > 0) setSelectedAlumnoCourseId(studentCourses[0].id);
    }
  }, [initialData]);

  // --- FUNCIONES DE FETCH ---
  const fetchClassroomData = async (providerToken: string) => {
    try {
      const coursesResponse = await fetch('https://classroom.googleapis.com/v1/courses', {
        headers: { 'Authorization': `Bearer ${providerToken}` },
      });
      const coursesData = await coursesResponse.json();
      const fetchedCourses: Course[] = coursesData.courses || [];

      const studentsPromises = fetchedCourses.map(async (course: Course) => {
        const studentsResponse = await fetch(`https://classroom.googleapis.com/v1/courses/${course.id}/students`, {
          headers: { 'Authorization': `Bearer ${providerToken}` },
        });
        const studentsData = await studentsResponse.json();
        return studentsData.students || [];
      });

      const assignmentsPromises = fetchedCourses.map(async (course: Course) => {
        const assignmentsResponse = await fetch(`https://classroom.googleapis.com/v1/courses/${course.id}/courseWork`, {
          headers: { 'Authorization': `Bearer ${providerToken}` },
        });
        const assignmentsData = await assignmentsResponse.json();
        // Map Classroom assignments to SupabaseAssignment interface
        return (assignmentsData.courseWork || []).map((assignment: any) => ({
          id: assignment.id,
          course_id: course.id,
          title: assignment.title,
          description: assignment.description || '',
        }));
      });

      const allStudents = (await Promise.all(studentsPromises)).flat();
      const allAssignments = (await Promise.all(assignmentsPromises)).flat();

      return { courses: fetchedCourses, students: allStudents, assignments: allAssignments };
    } catch (error) {
      console.error("Error fetching Classroom data:", error);
      throw error;
    }
  };

  const fetchSupabaseGamificationData = async (classroomStudents: Student[]): Promise<EnrichedStudent[]> => {
    console.log('🔄 Sincronizando datos de gamificación con Supabase...');
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email, system_role, streak, xp');

      if (profilesError) throw profilesError;

      const profileMap = new Map(profiles.map(p => [p.email, p.id]));
      console.log('✅ Perfiles de Supabase mapeados:', profileMap);

      const { data: studentProgress, error: progressError } = await supabase.from('student_progress').select('*');
      if (progressError) throw progressError;

      const { data: microChallenges, error: challengesError } = await supabase.from('micro_challenges').select('*');
      if (challengesError) throw challengesError;

      const { data: assignments, error: assignmentsError } = await supabase.from('assignments').select('*');
      if (assignmentsError) throw assignmentsError;

      const enrichedStudents: EnrichedStudent[] = classroomStudents.map(student => {
        const profileId = profileMap.get(student.profile.emailAddress);
        const studentProfile = profiles.find(p => p.id === profileId);
        const studentSystemRole = studentProfile?.system_role || 'alumno';

        let studentGamification: EnrichedStudent = {
          ...student,
          profile_id: profileId || student.profile.id,
          system_role: studentSystemRole,
          status: 'ok', racha: 0, progreso: 0, ultima_act: 'Nunca', xp: 0,
        };

        if (profileId && studentProfile) {
          const studentProgressRecords = studentProgress.filter(sp => sp.student_profile_id === profileId);
          // ... lógica para calcular progreso, xp, racha, etc.
          studentGamification.xp = studentProfile.xp;
          studentGamification.racha = studentProfile.streak;

          // Lógica para marcar al alumno en riesgo si la racha es 0
          if (studentProfile.streak === 0) {
            studentGamification.status = 'riesgo';
          } else {
            studentGamification.status = 'ok'; // O 'alerta' si hay otra condición
          }
        } else {
          // Si no hay perfil de Supabase, el alumno está en riesgo por falta de datos
          studentGamification.status = 'riesgo';
        }
        return studentGamification;
      });
      return enrichedStudents;
    } catch (error) {
      console.error("Error fetching Supabase gamification data:", error);
      return classroomStudents.map(student => ({
        ...student, profile_id: student.profile.id, system_role: 'alumno',
        status: 'riesgo', racha: 0, progreso: 0, ultima_act: 'Error', xp: 0,
        currentMicroChallenge: { titulo: "Error al cargar.", tareaPadre: "N/A", xp: 0 },
      }));
    }
  };

  const handleSignIn = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        scopes: 'https://www.googleapis.com/auth/classroom.courses https://www.googleapis.com/auth/classroom.rosters https://www.googleapis.com/auth/classroom.coursework.students https://www.googleapis.com/auth/classroom.coursework.me https://www.googleapis.com/auth/calendar.events.readonly'
      }
    });
  };

  const courses = initialData?.courses || [];
  const [students, setStudents] = useState<EnrichedStudent[]>([]);
  const assignments = initialData?.assignments || [];

  useEffect(() => {
    if (initialData?.students) {
      setStudents(initialData.students);
    }
  }, [initialData]);

  const handleUpdateStudent = (updatedStudent: EnrichedStudent) => {
    setStudents(prevStudents =>
      prevStudents.map(s =>
        s.profile_id === updatedStudent.profile_id ? updatedStudent : s
      )
    );
  };

  // --- RENDERIZADO ---
  if (loading) {
    return <div className="flex items-center justify-center h-screen bg-gray-100"><p className="text-gray-600">Cargando...</p></div>;
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center p-8 bg-white shadow-lg rounded-xl">
          <img src="https://www.semillerodigital.org/images/logo-semillero-digital.png" alt="Logo" className="mx-auto h-16 mb-4" />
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
    switch (activeRole) {
      case 'coordinador':
        return <CoordinadorView students={students} courses={courses} />;
      case 'profesor':
        return currentUser && <ProfesorView students={students} courses={courses} assignments={assignments} selectedCourseId={selectedCourseId} setSelectedCourseId={setSelectedCourseId} currentUser={currentUser} />;
      case 'alumno':
        const currentCourse = courses.find(course => course.id === selectedAlumnoCourseId) || null;
        let currentEnrichedStudent = students.find(s => s.profile_id === currentUser?.id);

        console.log('🐞 Depuración AlumnoView');
        console.log('ID de usuario actual:', currentUser?.id);

        // Nueva lógica: si el perfil de estudiante no se encontró, lo creamos a partir de currentUser.
        if (!currentEnrichedStudent && currentUser && currentUser.role === 'alumno') {
          console.log('⚠️ Perfil de estudiante no encontrado en lista de Classroom. Creando perfil de respaldo...');
          currentEnrichedStudent = {
            userId: currentUser.id,
            profile_id: currentUser.id,
            system_role: currentUser.role,
            status: 'ok',
            racha: 0,
            progreso: 0,
            ultima_act: 'Nunca',
            xp: 0,
            profile: {
              id: currentUser.id,
              name: { givenName: currentUser.full_name, familyName: '', fullName: currentUser.full_name },
              emailAddress: currentUser.email || '',
              photoUrl: currentUser.avatar_url,
              permissions: []
            },
            courseId: selectedAlumnoCourseId || ''
          };
        }

        console.log('Estudiante enriquecido encontrado:', currentEnrichedStudent);

        if (!currentEnrichedStudent) {
          return (
            <div className="text-center p-8 bg-white rounded-lg shadow-md">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Cargando perfil de estudiante...</h2>
              <p className="text-gray-600">Esto puede tardar unos segundos mientras sincronizamos tus datos.</p>
            </div>
          );
        }

        return <AlumnoView course={currentCourse} student={currentEnrichedStudent} courses={courses} selectedCourseId={selectedAlumnoCourseId} setSelectedCourseId={setSelectedAlumnoCourseId} setStudent={handleUpdateStudent as any} />;
      default:
        return <div className="p-8 text-center text-red-500">Rol no reconocido.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {currentUser && <Header currentUser={currentUser} />}
      {currentUser && <RoleTabs activeRole={activeRole} setActiveRole={setActiveRole} userRole={currentUser.role} />}
      <main className="container mx-auto px-4 py-6">
        {renderView()}
      </main>
    </div>
  );
}
