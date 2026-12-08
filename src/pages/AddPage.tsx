import { useState, useEffect } from 'react';
import { Form, Button, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../store';
import { fetchDraft, createLanguage, publishLanguage, fetchLanguages } from '../store/languagesSlice';

export const AddPage = () => {
  // Состояния для формы создания (Шаг 1)
  const [title, setTitle] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);

  // Состояния для формы публикации (Шаг 2)
  const [description, setDescription] = useState('');
  const [matchPercent, setMatchPercent] = useState(50);
  const [divergenceDate, setDivergenceDate] = useState(new Date().toISOString().split('T')[0]);
  const [family, setFamily] = useState('Индоевропейская');
  const [size, setSize] = useState('100 слов');

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { draftItem, loading } = useSelector((state: RootState) => state.languages);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchDraft());
    }
  }, [isAuthenticated, dispatch]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', title);
    if (image) formData.append('image', image);
    if (video) formData.append('video', video);

    dispatch(createLanguage(formData)).then(() => {
      dispatch(fetchDraft());
      setImage(null);
      setVideo(null);
    });
  };

  const handlePublish = () => {
    if (draftItem?.id) {
      // Формируем объект с атрибутами (1 и 2 - это их ID в базе данных)
      const attributes = {
        "1": family,
        "2": size
      };

      dispatch(publishLanguage({
        id: draftItem.id,
        title: draftItem.title || 'Без названия',
        description: description || 'Описание отсутствует',
        matchPercent: matchPercent,
        divergenceDate: divergenceDate,
        attributes: attributes // <--- Передаем атрибуты
      })).then(() => {
        dispatch(fetchLanguages(''));
        navigate('/grid');
      });
    }
  };

  if (!isAuthenticated) return <div className="p-4 text-center mt-5">Войдите в систему</div>;
  if (loading) return <div className="p-4 text-center mt-5"><Spinner animation="border" /></div>;

  // ЕСЛИ ЧЕРНОВИК ЕСТЬ - ПОКАЗЫВАЕМ ФОРМУ ПУБЛИКАЦИИ
  if (draftItem) {
    return (
      <div className="p-4" style={{ paddingBottom: '80px' }}>
        <h2 style={{ color: '#93358D' }}>Публикация</h2>
        <p>Название: <b>{draftItem.title}</b></p>

        <Form.Group className="mb-3">
          <Form.Label>Описание</Form.Label>
          <Form.Control as="textarea" rows={3} value={description} onChange={e => setDescription(e.target.value)} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Процент совпадений</Form.Label>
          <Form.Control type="number" value={matchPercent} onChange={e => setMatchPercent(Number(e.target.value))} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Дата расхождения</Form.Label>
          <Form.Control type="date" value={divergenceDate} onChange={e => setDivergenceDate(e.target.value)} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Языковая семья</Form.Label>
          <Form.Control type="text" value={family} onChange={e => setFamily(e.target.value)} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Размер списка</Form.Label>
          <Form.Control type="text" value={size} onChange={e => setSize(e.target.value)} />
        </Form.Group>

        <Button onClick={handlePublish} className="w-100 mt-4" style={{ background: '#195DE1' }}>Опубликовать</Button>
      </div>
    );
  }

  // ЕСЛИ ЧЕРНОВИКА НЕТ - ПОКАЗЫВАЕМ ФОРМУ СОЗДАНИЯ
  return (
    <div className="p-4" style={{ paddingBottom: '80px' }}>
      <h2 style={{ color: '#93358D' }}>Добавить язык</h2>
      <Form onSubmit={handleCreate}>

        <Form.Group className="mb-3">
          <Form.Label>Название</Form.Label>
          <Form.Control type="text" placeholder="Введите название" value={title} onChange={e => setTitle(e.target.value)} required />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Флаг (картинка)</Form.Label>
          <Form.Control type="file" accept="image/*" onChange={e => setImage((e.target as HTMLInputElement).files![0])} />
          {image && <img src={URL.createObjectURL(image)} alt="Превью" style={{ width: '100%', maxHeight: '150px', objectFit: 'contain', marginTop: '10px', borderRadius: '8px' }} />}
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Видео</Form.Label>
          <Form.Control type="file" accept="video/*" onChange={e => setVideo((e.target as HTMLInputElement).files![0])} />
          {video && <video src={URL.createObjectURL(video)} controls style={{ width: '100%', maxHeight: '150px', marginTop: '10px', borderRadius: '8px' }} />}
        </Form.Group>

        <Button type="submit" className="w-100" style={{ background: '#93358D' }}>Далее</Button>
      </Form>
    </div>
  );
};
