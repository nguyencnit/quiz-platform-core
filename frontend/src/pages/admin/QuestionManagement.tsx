import { useEffect, useState, useRef } from 'react';
import api from '../../services/api';
import QuestionForm from '../../components/admin/QuestionForm';
import JsonViewModal from '../../components/common/JsonViewModal';
import Skeleton from '../../components/common/Skeleton';

interface Question {
  id: number;
  content: string;
  topic: string;
  difficulty: string;
  topicObj?: { id: number; name: string };
  options: { id: number; content: string; isCorrect: boolean }[];
  explanation?: string;
  source?: string;
  externalId?: string;
}

interface Topic {
  id: number;
  name: string;
}

export default function QuestionManagement() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<any>(undefined);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [jsonData, setJsonData] = useState<any>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<number | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedTopicId, setSelectedTopicId] = useState<string>(''); // Filter state

  useEffect(() => {
      const timer = setTimeout(() => setDebouncedSearch(search), 500);
      return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchTopics();
  }, []);

  useEffect(() => {
    fetchQuestions();
  }, [page, debouncedSearch, selectedTopicId]);

  const fetchTopics = async () => {
      try {
          const res = await api.get('/topics');
          setTopics(res.data);
      } catch (error) {
          console.error('Failed to fetch topics', error);
      }
  };

  const fetchQuestions = async () => {
    setLoading(true);
    try {
      let url = `/questions?page=${page}&limit=10&search=${debouncedSearch}`;
      if (selectedTopicId) {
          url += `&topicId=${selectedTopicId}`;
      }
      const response = await api.get(url);
      setQuestions(response.data.data);
      setTotalPages(Math.ceil(response.data.total / 10));
    } catch (error) {
      console.error('Failed to fetch questions', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
      setSelectedQuestionId(id);
      if (window.confirm('Are you sure you want to delete this question?')) {
          try {
              await api.delete(`/questions/${id}`);
              fetchQuestions();
              setSelectedQuestionId(null);
          } catch (error) {
              console.error('Failed to delete question', error);
              alert('Failed to delete question');
          }
      }
  };

  const handleEdit = async (id: number) => {
      setSelectedQuestionId(id);
      try {
          const res = await api.get(`/questions/${id}`);
          setEditingQuestion(res.data);
          setIsEditing(true);
      } catch (error) {
          console.error('Failed to fetch question details', error);
      }
  };

  const handleCreate = () => {
      setSelectedQuestionId(null);
      setEditingQuestion(undefined);
      setIsEditing(true);
  };

  const handleSuccess = () => {
      setIsEditing(false);
      fetchQuestions();
  };

  const handleImportClick = () => {
      fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const formData = new FormData();
      formData.append('file', file);

      try {
          setLoading(true);
          await api.post('/questions/import', formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
          });
          alert('Questions imported successfully!');
          fetchQuestions();
      } catch (error) {
          console.error('Failed to import questions', error);
          alert('Failed to import questions.');
      } finally {
          setLoading(false);
          if (fileInputRef.current) fileInputRef.current.value = '';
      }
  };

  const handleViewJson = (q: Question) => {
      setSelectedQuestionId(q.id);
      const answers: Record<string, string> = {};
      let correctAnswer = '';

      if (q.options) {
          q.options.forEach((opt, index) => {
              const label = String.fromCharCode(65 + index);
              answers[label] = opt.content;
              if (opt.isCorrect) {
                  correctAnswer += correctAnswer ? `, ${label}` : label;
              }
          });
      }

      const formattedData = {
          exam: "AWS Certified Solutions Architect - Associate SAA-C03",
          topic: q.topicObj?.id || 1,
          question_number: q.externalId ? parseInt(q.externalId) : q.id,
          question: q.content,
          answers: answers,
          correct_answer: correctAnswer,
          timestamp: new Date().toLocaleString(),
          source: q.source || "N/A"
      };

      setJsonData(formattedData);
      setJsonModalOpen(true);
  };

  const handleRowClick = (id: number) => {
      setSelectedQuestionId(id);
  };

  return (
    <div>
      <div className="sm:flex sm:items-center mb-6">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900">Question Bank</h1>
          <p className="mt-2 text-sm text-gray-700">Manage your question database.</p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none flex gap-3">
          {!isEditing && (
            <>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept=".json" 
                    onChange={handleFileChange}
                />
                <button
                    onClick={handleImportClick}
                    className="inline-flex items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                >
                    Import JSON
                </button>
                <button
                    onClick={handleCreate}
                    className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                >
                    Add Question
                </button>
            </>
          )}
        </div>
      </div>

      {isEditing ? (
          <QuestionForm 
            initialData={editingQuestion} 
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
                        placeholder="Search questions..."
                        className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 px-3"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="sm:w-64">
                    <select
                        className="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
                        value={selectedTopicId}
                        onChange={(e) => {
                            setSelectedTopicId(e.target.value);
                            setPage(1); // Reset to page 1 on filter change
                        }}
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
                        <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">ID</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Content</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Topic</th>
                        <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Difficulty</th>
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
                                <td className="px-3 py-4"><Skeleton className="h-4 w-full" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-24" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-16" /></td>
                                <td className="px-3 py-4"><Skeleton className="h-4 w-20" /></td>
                            </tr>
                        ))
                    ) : questions.map((q) => (
                        <tr 
                            key={q.id} 
                            onClick={() => handleRowClick(q.id)}
                            className={`cursor-pointer transition-colors ${selectedQuestionId === q.id ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}
                        >
                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">{q.id}</td>
                        <td className="px-3 py-4 text-sm text-gray-500 max-w-md truncate" title={q.content}>{q.content}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{q.topicObj?.name || q.topic}</td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            <span className={`inline-flex rounded-full px-2 text-xs font-semibold leading-5 ${
                                q.difficulty === 'Easy' ? 'bg-green-100 text-green-800' : 
                                q.difficulty === 'Hard' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                                {q.difficulty}
                            </span>
                        </td>
                        <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleViewJson(q); }} 
                                className="text-gray-600 hover:text-gray-900 mr-4" 
                                title="View Source"
                            >
                                View Source
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleEdit(q.id); }} 
                                className="text-indigo-600 hover:text-indigo-900 mr-4"
                            >
                                Edit
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); handleDelete(q.id); }} 
                                className="text-red-600 hover:text-red-900"
                            >
                                Delete
                            </button>
                        </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
                </div>
            </div>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 sm:px-6 mt-4 rounded-lg shadow">
                <div className="flex flex-1 justify-between sm:hidden">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="relative inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Previous
                    </button>
                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="relative ml-3 inline-flex items-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
                <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm text-gray-700">
                            Page <span className="font-medium">{page}</span> of <span className="font-medium">{totalPages}</span>
                        </p>
                    </div>
                    <div>
                        <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                            >
                                <span className="sr-only">Previous</span>
                                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                                </svg>
                            </button>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                            >
                                <span className="sr-only">Next</span>
                                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                                </svg>
                            </button>
                        </nav>
                    </div>
                </div>
            </div>
        </div>
      )}

      <JsonViewModal 
        isOpen={jsonModalOpen} 
        onClose={() => setJsonModalOpen(false)} 
        data={jsonData} 
        title="Question Source"
      />
    </div>
  );
}