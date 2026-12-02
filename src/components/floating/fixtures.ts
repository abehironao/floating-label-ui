import type { FloatingOption } from './types';

/** Sample data for stories (fictional) */
export const prefectureOptions: FloatingOption[] = [
  { label: '北海道', value: 'hokkaido' },
  { label: '東京都', value: 'tokyo' },
  { label: '神奈川県', value: 'kanagawa' },
  { label: '愛知県', value: 'aichi' },
  { label: '大阪府', value: 'osaka' },
  { label: '福岡県', value: 'fukuoka' },
  { label: '沖縄県', value: 'okinawa' },
];

export const staffOptions: FloatingOption[] = [
  { label: '佐藤 花子', value: 'sato' },
  { label: '鈴木 一郎', value: 'suzuki' },
  { label: '高橋 美咲', value: 'takahashi' },
  { label: '田中 健太', value: 'tanaka' },
  { label: '伊藤 さくら', value: 'ito' },
  { label: '渡辺 翔', value: 'watanabe' },
  { label: '山本 結衣', value: 'yamamoto' },
  { label: '中村 大輔', value: 'nakamura' },
  { label: '小林 陽菜', value: 'kobayashi' },
  { label: '加藤 蓮', value: 'kato' },
];

export const interestOptions: FloatingOption[] = [
  { label: 'フロントエンド', value: 'frontend' },
  { label: 'バックエンド', value: 'backend' },
  { label: 'インフラ', value: 'infra' },
  { label: 'デザイン', value: 'design' },
];

export const attendanceOptions: FloatingOption[] = [
  { label: '会場', value: 'venue' },
  { label: 'オンライン', value: 'online' },
];
