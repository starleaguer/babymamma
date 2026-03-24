# [Design] baby-food-recipe

## 1. UI/UX Design

### 1.1 Page Structure
- **Home (User)**:
    - **Header**: Service title and navigation.
    - **Category Tabs**: '이유식' (Baby Food) vs '유아식' (Toddler Food) switch.
    - **Ingredient Filter**: Horizontal scrolling list of ingredient icons (Multi-select).
    - **Recipe Grid**: Responsive grid showing filtered recipes.
- **Recipe Detail (User)**:
    - Recipe image, title, info (time/difficulty).
    - Ingredients list.
    - Step-by-step instructions.
- **Admin Dashboard**:
    - **Login**: Simple password-based entry (Supabase Auth).
    - **Recipe List**: Table view with search and edit/delete buttons.
    - **Recipe Form**: Input fields for title, category, ingredients (tags), instructions, time, difficulty, and image URL.

### 1.2 Component Breakdown
- `CategoryTab`: Toggle between "이유식" and "유아식".
- `IngredientChip`: Selectable icon + text for ingredients (e.g., 닭고기, 당근).
- `RecipeCard`: Image, title, tags for time and difficulty.
- `AdminRecipeForm`: Form validation and Supabase integration.

## 2. Data Schema (Supabase)

### 2.1 `recipes` Table
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `title` | String | Recipe Name |
| `category` | String | 'baby' (이유식) or 'toddler' (유아식) |
| `ingredients` | JSONB | List of ingredients (e.g., ["닭고기", "고구마"]) |
| `instructions` | Text | Step-by-step guide |
| `image_url` | Text | URL for recipe thumbnail |
| `time` | Integer | Cooking time in minutes |
| `difficulty` | String | 'Easy', 'Medium', 'Hard' |
| `created_at` | Timestamp | Auto-generated |

## 3. Technical Logic

### 3.1 Filtering Logic
- **AND/OR Logic**: If multiple ingredients are selected, show recipes that contain *at least one* (OR logic) of the selected items to maximize user discovery.
- **Dynamic Filtering**: The UI will filter the recipe list in real-time as ingredients are toggled.

### 3.2 Admin Authentication
- Use Supabase Auth (Email/Password) to protect the `/admin` route.
- Only authenticated users can access the CRUD operations.

## 4. Value Delivered
| Problem | Solution | Function UX Effect | Core Value |
| :--- | :--- | :--- | :--- |
| 복잡한 UI | 원페이지 컴포넌트 설계 | 최소한의 클릭으로 정보 도달 | 사용자 편의성 극대화 |
| 데이터 정합성 | 구조화된 DB 스키마 | 정확한 카테고리/재료 매칭 | 신뢰할 수 있는 정보 제공 |
| 관리 운영 리스크 | 직관적인 관리자 폼 | 개발 지식 없이도 콘텐츠 유지보수 가능 | 서비스 지속 가능성 확보 |
