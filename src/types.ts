export interface Recipe {
  id: string;
  title: string;
  category: 'baby' | 'toddler' | 'convenience';
  ingredients: string[];
  description: string;
  instructions: string;
  time: number;
  difficulty: '쉬움' | '보통' | '어려움';
  image_url: string;
  likes: number;
  min_age: number;
  author_id?: string;
  created_at?: string;
}
