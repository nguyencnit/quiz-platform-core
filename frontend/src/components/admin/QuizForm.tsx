import { useState, useEffect } from 'react';
import api from '../../services/api';

interface Topic {
  id: number;
  name: string;
}

interface QuizFormData {
  title: string;
  description: string;
  durationMinutes: number;
  questionCount: number;
  passPercentage: number;
  topicId: number | '';
}

interface QuizFormProps {
  initialData?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function QuizForm({ initialData, onSuccess, onCancel }: QuizFormProps) {
  const [formData, setFormData] = useState<QuizFormData>({
    title: '',
    description: '',
    durationMinutes: 60,
    questionCount: 10,
    passPercentage: 70,
    topicId: '',
  });
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/topics').then((res) => setTopics(res.data));

    if (initialData) {
      setFormData({
        title: initialData.title,
        description: initialData.description || '',
        durationMinutes: initialData.durationMinutes,
        questionCount: initialData.questionCount,
        passPercentage: initialData.passPercentage,
        topicId: initialData.topic?.id || '',
      });
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
          ...formData,
          topicId: formData.topicId ? Number(formData.topicId) : undefined
      };

      if (initialData) {
        await api.patch(`/quizzes/${initialData.id}`, payload);
      } else {
        await api.post('/quizzes', payload);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save quiz', error);
      alert('Failed to save quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow">
      <div>
        <label className="block text-sm font-medium text-gray-700">Title</label>
        <input
          type="text"
          required
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Duration (minutes)</label>
          <input
            type="number"
            required
            min="1"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
            value={formData.durationMinutes}
            onChange={(e) => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Question Count</label>
          <input
            type="number"
            required
            min="1"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
            value={formData.questionCount}
            onChange={(e) => setFormData({ ...formData, questionCount: Number(e.target.value) })}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Pass Percentage (%)</label>
          <input
            type="number"
            required
            min="1"
            max="100"
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
            value={formData.passPercentage}
            onChange={(e) => setFormData({ ...formData, passPercentage: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Topic Source</label>
          <select
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
            value={formData.topicId}
            onChange={(e) => setFormData({ ...formData, topicId: e.target.value ? Number(e.target.value) : '' })}
          >
            <option value="">-- All Topics --</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Quiz'}
        </button>
      </div>
    </form>
  );
}