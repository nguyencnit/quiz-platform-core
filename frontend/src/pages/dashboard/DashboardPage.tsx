import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useQuizStore } from '../../store/useQuizStore';
import api from '../../services/api';
import Skeleton from '../../components/common/Skeleton';

interface Quiz {
  id: number;
  title: string;
  description: string;
  durationMinutes: number;
  questionCount: number;
}

const QuizCardSkeleton = () => (
    <div className="overflow-hidden rounded-lg bg-white shadow">
        <div className="px-4 py-5 sm:p-6">
            <Skeleton className="h-6 w-3/4 mb-4" />
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-1/2 mb-4" />
            <Skeleton className="h-10 w-24" />
        </div>
    </div>
);

export default function DashboardPage() {
  const { user, logout, isAdmin } = useAuthStore();
  const { setExamSession } = useQuizStore();
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [mistakeCount, setMistakeCount] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    fetchQuizzes();
    fetchMistakeCount();
  }, []);

  const fetchQuizzes = async () => {
    try {
      const response = await api.get('/quizzes');
      setQuizzes(response.data);
    } catch (error) {
      console.error('Failed to fetch quizzes', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMistakeCount = async () => {
      try {
          const response = await api.get('/analytics/mistake-bank');
          setMistakeCount(response.data.questionIds.length);
      } catch (error) {
          console.error('Failed to fetch mistake count', error);
      }
  };

  const startQuiz = async (quizId: number) => {
    try {
      const response = await api.post('/exam-sessions/start', {
        quizId,
        mode: 'Exam',
      });
      
      const { sessionId, questions, mode, durationMinutes } = response.data;
      setExamSession(sessionId, mode, questions);
      useQuizStore.setState({ durationMinutes });
      navigate('/exam');
    } catch (error) {
      console.error('Failed to start quiz', error);
      alert('Failed to start quiz. Please try again.');
    }
  };

  const startMistakeReview = async () => {
      try {
          const response = await api.get('/analytics/mistake-bank');
          const questionIds = response.data.questionIds;

          if (questionIds.length === 0) {
              alert('Great job! You have no mistakes to review.');
              return;
          }

          const startRes = await api.post('/exam-sessions/start', {
              mode: 'Practice',
              questionIds: questionIds
          });

          const { sessionId, questions, mode, durationMinutes } = startRes.data;
          setExamSession(sessionId, mode, questions);
          useQuizStore.setState({ durationMinutes });
          navigate('/exam');

      } catch (error) {
          console.error('Failed to start mistake review', error);
          alert('Failed to start mistake review.');
      }
  };

  const deleteQuiz = async (quizId: number) => {
      if (window.confirm('Are you sure you want to delete this quiz?')) {
          try {
              await api.delete(`/quizzes/${quizId}`);
              setQuizzes(quizzes.filter(q => q.id !== quizId));
          } catch (error) {
              console.error('Failed to delete quiz', error);
              alert('Failed to delete quiz. You might not have permission.');
          }
      }
  };

  const userNavigation = [
      { name: 'Bookmarks', href: '/bookmarks' },
      { name: 'History', href: '/history' },
      { name: 'Analytics', href: '/analytics' },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-indigo-600">AWS SAA-C03 Prep</h1>
              <div className="hidden md:ml-10 md:flex md:items-baseline md:space-x-4">
                {userNavigation.map(item => (
                    <Link key={item.name} to={item.href} className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                      {item.name}
                    </Link>
                ))}
                {isAdmin && (
                    <Link to="/admin" className="text-red-600 hover:text-red-800 px-3 py-2 rounded-md text-sm font-medium font-bold">
                      Admin Portal
                    </Link>
                )}
              </div>
            </div>
            <div className="hidden md:flex md:items-center md:gap-4">
              <Link to="/profile" className="text-sm text-gray-700 hover:text-indigo-600 font-medium">
                  {user?.fullName || user?.email} {isAdmin && <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-full ml-1">Admin</span>}
              </Link>
              <button
                onClick={logout}
                className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Logout
              </button>
            </div>
            <div className="-mr-2 flex md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                type="button"
                className="inline-flex items-center justify-center rounded-md bg-white p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none"
              >
                <span className="sr-only">Open main menu</span>
                {!isMobileMenuOpen ? (
                  <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                  </svg>
                ) : (
                  <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
            <div className="md:hidden">
                <div className="space-y-1 px-2 pb-3 pt-2">
                    {userNavigation.map(item => (
                        <Link key={item.name} to={item.href} className="block rounded-md px-3 py-2 text-base font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900">
                            {item.name}
                        </Link>
                    ))}
                    {isAdmin && (
                        <Link to="/admin" className="block rounded-md px-3 py-2 text-base font-medium text-red-600 hover:bg-gray-50 hover:text-red-800">
                            Admin Portal
                        </Link>
                    )}
                </div>
            </div>
        )}
      </nav>

      <main className="py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Mistake Bank Card */}
          <div className="mb-8 bg-gradient-to-r from-orange-50 to-red-50 overflow-hidden rounded-lg shadow border border-orange-200">
              <div className="px-4 py-5 sm:p-6 flex flex-col sm:flex-row justify-between sm:items-center">
                  <div className="mb-4 sm:mb-0">
                      <h3 className="text-lg font-medium leading-6 text-gray-900">Mistake Bank</h3>
                      <div className="mt-2 max-w-xl text-sm text-gray-500">
                          <p>Review questions you answered incorrectly in previous sessions.</p>
                          {mistakeCount !== null ? (
                              <p className="mt-1 font-bold text-orange-700">{mistakeCount} questions to review</p>
                          ) : <Skeleton className="h-5 w-32 mt-1" />}
                      </div>
                  </div>
                  <div className="flex-shrink-0">
                      <button
                          onClick={startMistakeReview}
                          disabled={mistakeCount === 0}
                          className="w-full inline-flex items-center justify-center rounded-md border border-transparent bg-orange-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          Start Mistake Review
                      </button>
                  </div>
              </div>
          </div>

          <h2 className="text-2xl font-bold mb-6">Available Quizzes</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {loading ? (
                <>
                    <QuizCardSkeleton />
                    <QuizCardSkeleton />
                    <QuizCardSkeleton />
                </>
              ) : (
                quizzes.map((quiz) => (
                  <div key={quiz.id} className="overflow-hidden rounded-lg bg-white shadow relative group">
                    {isAdmin && (
                        <button
                          onClick={() => deleteQuiz(quiz.id)}
                          className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Delete Quiz"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                          </svg>
                        </button>
                    )}

                    <div className="px-4 py-5 sm:p-6">
                      <h3 className="text-base font-semibold leading-6 text-gray-900 pr-6">{quiz.title}</h3>
                      <div className="mt-2 max-w-xl text-sm text-gray-500">
                        <p>{quiz.description}</p>
                        <p className="mt-2 text-xs text-gray-400">
                          {quiz.questionCount} questions | {quiz.durationMinutes} minutes
                        </p>
                      </div>
                      <div className="mt-5 flex gap-3">
                        <button 
                          onClick={() => startQuiz(quiz.id)}
                          className="flex-1 inline-flex justify-center items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                        >
                          Start Quiz
                        </button>
                        <Link
                          to={`/analytics/quiz/${quiz.id}`}
                          className="inline-flex justify-center items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
                        >
                          Analytics
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
        </div>
      </main>
    </div>
  );
}