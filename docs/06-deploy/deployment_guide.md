# 베이비밀 가이드 배포 및 유지보수 가이드 🚀

훌륭합니다! 베이비밀 가이드 프로젝트가 모바일 최적화, 다크모드, 유저 커뮤니티(좋아요, 유저 레시피 등록 및 수정) 기능까지 모두 갖추어 실서비스 수준의 완성도를 가지게 되었습니다. 이제 이 프로젝트를 널리 알리고 사람들에게 서비스하기 위한 **프론트엔드 배포(Vercel)**와 **백엔드 설정(Supabase)**, 그리고 **유지보수 전략**을 안내해 드립니다.

---

## 1단계: 프로젝트 소스 관리 (GitHub)
배포를 자동화하려면 가장 먼저 코드를 원격 저장소에 올려야 합니다.

1. **GitHub 로그인 및 새 레포지토리(Repository) 생성** (`babymamma` 등의 이름으로).
2. 터미널(VS Code 내)에서 다음 명령어로 코드를 업로드합니다:
   ```bash
   git add .
   git commit -m "First release: Premium Mobile UI, Auth, and User Recipes"
   git branch -M main
   git remote add origin https://github.com/당신의닉네임/babymamma.git
   git push -u origin main
   ```

---

## 2단계: 프론트엔드 무료 배포 (Vercel)
React + Vite 프론트엔드는 **Vercel**에 배포하는 것이 가장 빠르고 안정적입니다. 기본 제공되는 무료 티어(Hobby)로도 초기 유저를 감당하기 충분합니다.

1. [Vercel](https://vercel.com/)에 접속 후 GitHub 계정으로 로그인 (또는 회원가입) 합니다.
2. 대시보드에서 **"Add New..." > "Project"** 클릭.
3. 방금 만든 `babymamma` GitHub 레포지토리를 **Import** 합니다.
4. **Environment Variables (환경 변수)** 섹션 설정 (매우 중요!):
   로컬 개발 환경(`.env`)에 있는 두 변수를 똑같이 채워 넣습니다.
   - Name: `VITE_SUPABASE_URL` / Value: `https://[프로젝트ID].supabase.co`
   - Name: `VITE_SUPABASE_ANON_KEY` / Value: `[안전키]`
5. **[Deploy]** 버튼 클릭! 약 1~2분 뒤 나만의 실제 도메인(`예: babymamma.vercel.app`)이 발급됩니다.

---

## 3단계: 백엔드 및 로그인 연결 마무리 (Supabase)
앱 프론트가 실제 서버 도메인을 갖게 되었으므로, Supabase에서도 이에 맞게 설정(Whitelist)을 열어주어야 합니다.

1. **Site URL 변경**
   - Supabase 대시보드 > [이 프로젝트] > **Authentication** > **URL Configuration**
   - Vercel에서 발급해준 메인 도메인을 `Site URL`에 입력하고 저장합니다. (예: `https://babymamma.vercel.app`)
2. **Redirect URL (OAuth 로그인 호환성)**
   - 구글 소셜 로그인은 허용된 사이트에서만 작동합니다. 위 메뉴의 `Redirect URLs`에 `https://babymamma.vercel.app/*` 를 추가합니다.
3. **Google API Credentials 추가 승인 (옵션)**
   - 만약 구글 로그인을 커스텀(GCP API)으로 셋업하셨다면, 구글 클라우드 콘솔에 들어가서 `승인된 자바스크립트 원본` 및 `리디렉션 URI`에 Vercel 도메인을 추가해 줍니다.

---

## 4단계: 실무 운영과 유지보수 관리 (Admin/DevOps)

### 1. 콘텐츠 및 어드민(Admin) 관리
- 만들어둔 `/admin` 도메인은 관리자 계정(`admin@example.com` 등 설정하신 계정)으로 로그인 시 활성화됩니다.
- 초기에는 사용자가 부족하므로 **어드민 페이지를 통해 주기적으로 고퀄리티 레시피를 등록**해주면 앱의 활성도가 높아집니다.
- 유저가 올린 레시피에 부적절한 이미지나 내용이 없는지 홈 화면이나 데이터베이스 대시보드를 통해 주기적으로 모니터링하세요.

### 2. 비용 및 성능 검토 (Scale-up)
- **과금 우려 없음**: Vercel(무료 티어)과 Supabase(무료 티어: 데이터베이스 500MB, 파일 스토리지 1GB) 조합은 서비스 초기 한 달에 1천 명 이상 사용해도 충분합니다.
- 용량이 부족해지는 경우, 보통 이미지(스토리지) 쪽입니다. Supabase 대시보드 - **Storage**에 들어가 불필요한 이미지(`recipe-images` 버킷)나 테스트용으로 버려진 파일들을 가끔 청소해 주면 비용을 쉽게 절약할 수 있습니다.

### 3. 미래의 추가 개발 아이디어 (버전 2.0 로드맵)
서비스가 안정화된 후, 유저들의 피드백을 받아 다음과 같은 기능 확장을 고려할 수 있습니다.
- **댓글 / 리뷰 시스템:** 레시피 상세 페이지에 유저 간 커뮤니케이션 장소 추가
- **북마크 / 마이페이지 기능:** 레시피에 '좋아요❤️' 이외에도 나만의 냉장고 찜 목록을 폴더화
- **공유하기 버튼:** 카카오톡 링크 공유(Kakao SDK)나 웹 URL 복사 버튼 도입

> **축하합니다!🎉** 아이를 위한 특별한 앱이 세상에 나설 준비를 완벽히 마쳤습니다. Vercel 배포 진행 중 막히는 부분이 생기면 언제든 또 찾아와주세요!
