# 유아식 레시피 검색 앱 — 완성 💚

## 스크린샷

````carousel
![초기 화면](/Users/dudjun/.gemini/antigravity/brain/21d688f3-fa81-4221-9bf1-364684330086/initial_state_1774359755073.png)
<!-- slide -->
![검색 결과 - 당근](/Users/dudjun/.gemini/antigravity/brain/21d688f3-fa81-4221-9bf1-364684330086/search_results_carrot_1774359780765.png)
<!-- slide -->
![레시피 상세 모달](/Users/dudjun/.gemini/antigravity/brain/21d688f3-fa81-4221-9bf1-364684330086/modal_view_1774359812581.png)
<!-- slide -->
![조리방법 수정 기능 시연](/Users/dudjun/.gemini/antigravity/brain/21d688f3-fa81-4221-9bf1-364684330086/recipe_edit_demo_1774360200014.webp)
<!-- slide -->
![새 레시피 등록 기능 시연](/Users/dudjun/.gemini/antigravity/brain/21d688f3-fa81-4221-9bf1-364684330086/add_recipe_demo_1774360732146.webp)
````

## 기능 요약
| 재료 하이라이트 | 검색한 재료가 카드에 주황색으로 강조 |
| 상세 모달 | 조리법 · 소요시간 · 난이도 · 팁 제공 |
| 나이 뱃지 | 권장 개월수 표시 (6개월+ ~ 18개월+) |

## 레시피 DB 현황

**총 18가지** 유아식 레시피 내장

- 죽/이유식: 닭고기야채죽, 흰살생선야채죽
- 찜/구이: 당근달걀찜, 두부달걀구이, 소고기완자
- 반찬: 브로콜리두부무침, 시금치달걀볶음, 닭고기양배추볶음
- 국/찌개: 소고기무국, 시금치된장국, 두부순두부찌개
- 주식: 달걀야채볶음밥, 닭고기우동, 참치야채주먹밥
- 간식: 고구마팬케이크, 바나나오트밀팬케이크, 고구마라떼
- 수프: 감자수프

## 파일 구조

```
/Users/dudjun/code/test/
├── index.html   # 앱 구조
├── style.css    # 다크 테마 프리미엄 디자인
└── app.js       # 검색 로직 + 레시피 DB
```
