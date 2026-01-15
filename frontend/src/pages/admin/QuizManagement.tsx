import { useEffect, useState } from 'react';
import api from '../../services/api';
import QuizForm from '../../components/admin/QuizForm';
import Skeleton from '../../components/common/Skeleton';

interface Quiz {
  id: number;
  title: string;
  description: string;
  durationMinutes: number;
  questionCount: number;
  passPercentage: number;
  topic?: {
      id: number;
      name: string;
  };
}

interface Topic {
  id: number;
  name: string;
}

export default function QuizManagement() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | undefined>(undefined);
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedQuizId, setSelectedQuizId] = useState<number | null>(null);

  useEffect(() => {
      const timer = setTimeout(() => setDebouncedSearch(search), 500);
      return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    fetchQuizzes();
  }, [selectedTopicId, debouncedSearch]);

  const fetchTopics = async () => {
      try {
          const res = await api.get('/topics');
          setTopics(res.data);
      } catch (error) {
          console.error('Failed to fetch topics', error);
      }
  };

  const fetchQuizzes = async () => {
    setLoading(true);
    try {
      let url = '/quizzes?';
      if (selectedTopicId) {
          url += `topicId=${selectedTopicId}&`;
      }
      if (debouncedSearch) {
          url += `search=${debouncedSearch}`;
      }
      const response = await api.get(url);
      setQuizzes(response.data);
    } catch (error) {
      console.error('Failed to fetch quizzes', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
      setSelectedQuizId(id);
      if (window.confirm('Are you sure you want to delete this quiz?')) {
          try {
              await api.delete(`/quizzes/${id}`);
              setQuizzes(quizzes.filter(q => q.id !== id));
              setSelectedQuizId(null);
          } catch (error) {
              console.error('Failed to delete quiz', error);
              alert('Failed to delete quiz');
          }
      }
  };

  const handleEdit = (quiz: Quiz) => {
      setSelectedQuizId(quiz.id);
      setEditingQuiz(quiz);
      setIsEditing(true);
  };

  const handleCreate = () => {
      setSelectedQuizId(null);
      setEditingQuiz(undefined);
      setIsEditing(true);
  };

  const handleSuccess = () => {
      setIsEditing(false);
      fetchQuizzes();
  };

  return (
    <div>
      <div className="sm:flex sm:items-center mb-6">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Quiz Management</h1>
          <p className="mt-2 text-sm text-gray-700">Create and manage exam configurations.</p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
          {!isEditing && (
            <button
                onClick={handleCreate}
                className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
            >
                Create New Quiz
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
          <QuizForm 
            initialData={editingQuiz} 
            onSuccess={handleSuccess} 
            onCancel={() => setIsEditing(false)} 
          />
      ) : (
        <div className="mt-8 flex flex-col">
            {/* Filters */}
            <div className="mb-4 flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                    <input
                        type="text"
                        placeholder="Search quizzes..."
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="sm:w-64">
                    <select
                        className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        value={selectedTopicId}
                        onChange={(e) => setSelectedTopicId(e.target.value)}
                    >
                        <option value="">All Topics</option>
                        {topics.map((t) => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                    <tr>
                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">Title</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Topic</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Duration</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Questions</th>
                        <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                        <span className="sr-only">Actions</span>
                        </th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                    {loading ? (
                        [...Array(5)].map((_, i) => (
                            <tr key={i}>
                                <td className="py-4 pl-4 pr-3 sm:pl-6"><Skeleton className="h-4 w-8" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-32" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-16" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-16" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-20" /></td>
                            </tr>
                        ))
                    ) : quizzes.map((quiz) => (
                        <tr 
                            key={quiz.id}
                            onClick={() => setSelectedQuizId(quiz.id)}
                            className={`cursor-pointer transition-colors ${selectedQuizId === quiz.id ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
                        >
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{quiz.title}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{quiz.topic?.name || 'All Topics'}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{quiz.durationMinutes} min</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{quiz.questionCount}</td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                            <button onClick={(e) => { e.stopPropagation(); handleEdit(quiz); }} className="text-indigo-600 hover:text-indigo-900 mr-4">Edit</button>
                            <button onClick={(e) => { e.stopPropagation(); handleDelete(quiz.id); }} className="text-red-600 hover:text-red-900">Delete</button>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
            </div>
            </div>
        </div>
      )}
    </div>
  );
}