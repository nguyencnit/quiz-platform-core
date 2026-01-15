import { useState, useEffect, useRef } from 'react';
import api from '../../services/api';

interface Topic {
  id: number;
  name: string;
}

interface OptionData {
  id?: number;
  content: string;
  isCorrect: boolean;
}

interface QuestionFormData {
  content: string;
  topic: string;
  topicId: number | '';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation: string;
  options: OptionData[];
}

interface QuestionFormProps {
  initialData?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function QuestionForm({ initialData, onSuccess, onCancel }: QuestionFormProps) {
  const [formData, setFormData] = useState<QuestionFormData>({
    content: '',
    topic: '',
    topicId: '',
    difficulty: 'Medium',
    explanation: '',
    options: [
        { content: '', isCorrect: false },
        { content: '', isCorrect: false },
        { content: '', isCorrect: false },
        { content: '', isCorrect: false }
    ],
  });
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.get('/topics').then((res) => setTopics(res.data));

    if (initialData) {
      setFormData({
        content: initialData.content,
        topic: initialData.topic || '',
        topicId: initialData.topicObj?.id || '',
        difficulty: initialData.difficulty,
        explanation: initialData.explanation || '',
        options: initialData.options || [],
      });
    }
  }, [initialData]);

  const handleOptionChange = (index: number, field: keyof OptionData, value: any) => {
      const newOptions = [...formData.options];
      newOptions[index] = { ...newOptions[index], [field]: value };
      setFormData({ ...formData, options: newOptions });
  };

  const addOption = () => {
      setFormData({
          ...formData,
          options: [...formData.options, { content: '', isCorrect: false }]
      });
  };

  const removeOption = (index: number) => {
      const newOptions = formData.options.filter((_, i) => i !== index);
      setFormData({ ...formData, options: newOptions });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const uploadData = new FormData();
      uploadData.append('file', file);

      setUploading(true);
      try {
          const res = await api.post('/questions/upload-image', uploadData, {
              headers: { 'Content-Type': 'multipart/form-data' }
          });
          
          const imageUrl = res.data.url;
          const imageMarkdown = `\n![Image](${imageUrl})\n`;
          setFormData(prev => ({ ...prev, content: prev.content + imageMarkdown }));
          
      } catch (error) {
          console.error('Failed to upload image', error);
          alert('Failed to upload image');
      } finally {
          setUploading(false);
          if (imageInputRef.current) imageInputRef.current.value = '';
      }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const selectedTopic = topics.find(t => t.id === Number(formData.topicId));
      
      const payload = {
          ...formData,
          topic: selectedTopic ? selectedTopic.name : formData.topic,
          topicId: formData.topicId ? Number(formData.topicId) : undefined
      };

      if (initialData) {
        await api.patch(`/questions/${initialData.id}`, payload);
      } else {
        await api.post('/questions', payload);
      }
      onSuccess();
    } catch (error) {
      console.error('Failed to save question', error);
      alert('Failed to save question');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow">
      <div>
        <div className="flex justify-between items-center mb-1">
            <label className="block text-sm font-medium text-gray-700">Question Content</label>
            <div>
                <input 
                    type="file" 
                    ref={imageInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageUpload}
                />
                <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    disabled={uploading}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                    {uploading ? 'Uploading...' : '+ Insert Image'}
                </button>
            </div>
        </div>
        <textarea
          required
          rows={5}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2 font-mono"
          value={formData.content}
          onChange={(e) => setFormData({ ...formData, content: e.target.value })}
          placeholder="Enter question text here. Use Markdown for formatting."
        />
        <p className="mt-1 text-xs text-gray-500">Supports Markdown. Use the button above to insert images.</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Topic</label>
          <select
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
            value={formData.topicId}
            onChange={(e) => setFormData({ ...formData, topicId: e.target.value ? Number(e.target.value) : '' })}
          >
            <option value="">-- Select Topic --</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Difficulty</label>
          <select
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
            value={formData.difficulty}
            onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Options</label>
          <div className="space-y-3">
              {formData.options.map((option, index) => (
                  <div key={index} className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                        checked={option.isCorrect}
                        onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}
                        title="Mark as correct answer"
                      />
                      <input
                        type="text"
                        required
                        placeholder={`Option ${String.fromCharCode(65 + index)}`}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                        value={option.content}
                        onChange={(e) => handleOptionChange(index, 'content', e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => removeOption(index)}
                        className="text-red-500 hover:text-red-700"
                        title="Remove option"
                      >
                          ✕
                      </button>
                  </div>
              ))}
          </div>
          <button
            type="button"
            onClick={addOption}
            className="mt-2 text-sm text-indigo-600 hover:text-indigo-500 font-medium"
          >
            + Add Option
          </button>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Explanation</label>
        <textarea
          rows={3}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
          value={formData.explanation}
          onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
          placeholder="Explain why the answer is correct..."
        />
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
          {loading ? 'Saving...' : 'Save Question'}
        </button>
      </div>
    </form>
  );
}