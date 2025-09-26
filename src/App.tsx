import React, { useState, useEffect } from 'react';
import Header from './components/Header.tsx';
import RoleTabs from './components/RoleTabs.tsx';
import CoordinadorView from './views/CoordinadorView.tsx';
import ProfesorView from './views/ProfesorView.tsx';
import AlumnoView from './views/AlumnoView.tsx';
import { supabase } from './lib/supabaseClient.ts';
import { Session, User } from '@supabase/supabase-js';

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
  role: string;
}

export interface SupabaseAssignment {
  id: string;
  course_id: string;
  title: string;
  description: string;
}

export interface SupabaseMicroChallenge {
  id: number;
  assignment_id: string;
  title: string;
  xp: number;
  created_at: string;
}

export interface SupabaseStudentProgress {
  id: number;
  student_id: string; // This references profiles(id)
  challenge_id: number;
  completed_at: string | null;
  status: 'pending' | 'completed';
}

// Extended Student type to include gamification data
export interface EnrichedStudent extends Student {
  status: 'ok' | 'alerta' | 'riesgo';
  racha: number;
  progreso: number;
  ultima_act: string;
  xp: number;
  currentMicroChallenge?: {
    titulo: string;
    tareaPadre: string;
    xp: number;
  };
}

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [activeRole, setActiveRole] = useState('alumno'); // Default to 'alumno' as per prompt
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<EnrichedStudent[]>([]); // Use EnrichedStudent
  const [loading, setLoading] = useState(true);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null); // New state for selected course

  useEffect(() => {
    const getSessionAndProfile = async () => {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      if (session) {
        await fetchUserProfile(session.user);
      } else {
        setLoading(false);
      }
    };

    getSessionAndProfile();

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

  useEffect(() => {
    const loadClassroomAndSupabaseData = async () => {
      if (session?.provider_token) {
        setLoading(true);
        try {
          const { courses: fetchedCourses, students: classroomStudents, determinedRole } = await fetchClassroomData(session.provider_token);
          setCourses(fetchedCourses);
          // Set the initial selected course to the first one if available
          if (fetchedCourses.length > 0) {
            setSelectedCourseId(fetchedCourses[0].id);
          }

          const enrichedStudents = await fetchSupabaseGamificationData(session.provider_token, classroomStudents);
          setStudents(enrichedStudents);

          setCurrentUser(prevUser => prevUser ? { ...prevUser, role: determinedRole } : null);
          setActiveRole(determinedRole);
        } catch (error) {
          console.error("Error loading Classroom or Supabase data:", error);
        } finally {
          setLoading(false);
        }
      }
    };

    loadClassroomAndSupabaseData();
  }, [session?.provider_token]); // Only re-run when provider_token changes

  const fetchUserProfile = async (user: User) => {
    setLoading(true);
    const userProfile: CurrentUser = {
      id: user.id,
      full_name: user.user_metadata.full_name || user.email || 'Usuario',
      avatar_url: user.user_metadata.avatar_url || 'https://placehold.co/100x100/E2E8F0/4A5568?text=U',
      email: user.email,
      role: '' // Role will be determined by fetchClassroomData
    };
    setCurrentUser(userProfile);
    // setActiveRole(userProfile.role); // Do not set activeRole here, it will be set after role determination
    setLoading(false);
  };

  const fetchClassroomData = async (providerToken: string) => {
    setLoading(true);
    try {
      const coursesResponse = await fetch('https://classroom.googleapis.com/v1/courses', {
        headers: {
          'Authorization': `Bearer ${providerToken}`,
        },
      });
      const coursesData = await coursesResponse.json();
      const fetchedCourses: Course[] = coursesData.courses || [];

      // Determine role based on teacherFolder
      const isTeacher = fetchedCourses.some(course => course.teacherGroupEmail); // Assuming teacherGroupEmail implies teacherFolder
      const determinedRole = isTeacher ? 'profesor' : 'alumno';

      const studentsPromises = fetchedCourses.map(async (course: Course) => {
        const studentsResponse = await fetch(`https://classroom.googleapis.com/v1/courses/${course.id}/students`, {
          headers: {
            'Authorization': `Bearer ${providerToken}`,
          },
        });
        const studentsData = await studentsResponse.json();
        return studentsData.students || [];
      });

      const allStudents = (await Promise.all(studentsPromises)).flat();

      return { courses: fetchedCourses, students: allStudents, determinedRole };

    } catch (error) {
      console.error("Error fetching Classroom data:", error);
      throw error; // Re-throw to be caught by the useEffect
    } finally {
      // setLoading(false); // Handled by the useEffect caller
    }
  };

  const fetchSupabaseGamificationData = async (providerToken: string, classroomStudents: Student[]): Promise<EnrichedStudent[]> => {
    try {
      // Fetch profiles to map Google Classroom userId to Supabase profile_id
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name, email');

      if (profilesError) throw profilesError;

      const profileMap = new Map(profiles.map(p => [p.email, p.id]));

      // Fetch all student progress and micro challenges
      const { data: studentProgress, error: progressError } = await supabase
        .from('student_progress')
        .select('*');

      if (progressError) throw progressError;

      const { data: microChallenges, error: challengesError } = await supabase
        .from('micro_challenges')
        .select('*');

      if (challengesError) throw challengesError;

      const { data: assignments, error: assignmentsError } = await supabase
        .from('assignments')
        .select('*');

      if (assignmentsError) throw assignmentsError;

      const enrichedStudents: EnrichedStudent[] = classroomStudents.map(student => {
        const profileId = profileMap.get(student.profile.emailAddress);
        let studentGamification: EnrichedStudent = {
          ...student, // Start with base student properties
          status: 'ok', // Default status
          racha: 0,
          progreso: 0,
          ultima_act: 'Nunca',
          xp: 0,
          currentMicroChallenge: undefined,
        };

        if (profileId) {
          const studentProgressRecords = studentProgress.filter(sp => sp.student_id === profileId);
          const completedChallenges = studentProgressRecords.filter(sp => sp.status === 'completed');
          const totalChallenges = microChallenges.length; // Assuming all micro_challenges are assigned to all students for simplicity

          // Calculate XP
          studentGamification.xp = completedChallenges.reduce((sum, sp) => {
            const challenge = microChallenges.find(mc => mc.id === sp.challenge_id);
            return sum + (challenge?.xp || 0);
          }, 0);

          // Calculate Progress
          studentGamification.progreso = totalChallenges > 0 ? Math.round((completedChallenges.length / totalChallenges) * 100) : 0;

          // Calculate Streak (simplified: count consecutive days with completed challenges)
          if (completedChallenges.length > 0) {
            const sortedCompletions = completedChallenges
              .map(sp => new Date(sp.completed_at!))
              .sort((a, b) => a.getTime() - b.getTime());

            let currentStreak = 0;
            let lastCompletionDate: Date | null = null;

            for (const completionDate of sortedCompletions) {
              if (lastCompletionDate === null) {
                currentStreak = 1;
              } else {
                const diffTime = Math.abs(completionDate.getTime() - lastCompletionDate.getTime());
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                if (diffDays === 1) {
                  currentStreak++;
                } else if (diffDays > 1) {
                  currentStreak = 1; // Reset streak if not consecutive
                }
              }
              lastCompletionDate = completionDate;
            }
            studentGamification.racha = currentStreak;

            // Last Activity
            studentGamification.ultima_act = sortedCompletions[sortedCompletions.length - 1]?.toLocaleDateString('es-ES') || 'Nunca';
          }

          // Determine Status (simplified heuristic)
          if (studentGamification.progreso === 100) {
            studentGamification.status = 'ok';
          } else if (studentGamification.progreso > 50 && studentGamification.racha > 0) {
            studentGamification.status = 'ok';
          } else if (studentGamification.progreso > 20 && studentGamification.racha === 0) {
            studentGamification.status = 'alerta';
          } else {
            studentGamification.status = 'riesgo';
          }

          // Assign a current micro-challenge (simplified: pick a random pending one or a generic one)
          const pendingChallenges = microChallenges.filter(mc =>
            !studentProgressRecords.some(sp => sp.challenge_id === mc.id && sp.status === 'completed')
          );

          if (pendingChallenges.length > 0) {
            const randomChallenge = pendingChallenges[Math.floor(Math.random() * pendingChallenges.length)];
            const parentAssignment = assignments.find(a => a.id === randomChallenge.assignment_id);
            studentGamification.currentMicroChallenge = {
              titulo: randomChallenge.title,
              tareaPadre: parentAssignment?.title || 'Tarea General',
              xp: randomChallenge.xp,
            };
          } else {
            studentGamification.currentMicroChallenge = {
              titulo: "No hay micro-desafíos pendientes. ¡Excelente trabajo!",
              tareaPadre: "N/A",
              xp: 0,
            };
          }
        }

        return studentGamification; // Directly return EnrichedStudent
      });

      return enrichedStudents;

    } catch (error) {
      console.error("Error fetching Supabase gamification data:", error);
      return classroomStudents.map(student => ({
        ...student,
        status: 'riesgo', // Default to risk on error
        racha: 0,
        progreso: 0,
        ultima_act: 'Error',
        xp: 0,
        currentMicroChallenge: {
          titulo: "Error al cargar desafíos.",
          tareaPadre: "N/A",
          xp: 0,
        },
      }));
    }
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
    // Ensure courses and students are loaded before rendering views
    if (loading) return null;

    switch (activeRole) {
      case 'coordinador':
        return <CoordinadorView students={students} courses={courses} />;
      case 'profesor':
        return (
          <ProfesorView
            students={students}
            courses={courses}
            selectedCourseId={selectedCourseId}
            setSelectedCourseId={setSelectedCourseId}
          />
        );
      case 'alumno':
        const currentCourse = courses.length > 0 ? courses[0] : null;
        // Find the current user's enriched student data
        const currentEnrichedStudent = students.find(s => s.userId === currentUser?.id);
        return <AlumnoView course={currentCourse} student={currentEnrichedStudent} />;
      default: return <div className="p-8 text-center text-red-500">Rol no reconocido.</div>;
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
