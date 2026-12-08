// Заменяем прямой URL MinIO на прокси-путь
export const getMediaUrl = (url: string | undefined) => {
  if (!url) return '';
  // Если ссылка ведет на наш MinIO, заменяем её на /media
  if (url.includes('localhost:9000/glotto')) {
    return url.replace('http://localhost:9000/glotto', '/media');
  }
  return url;
};
