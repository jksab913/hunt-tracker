# 🚀 Hunt Tracker 배포 가이드

처음 해보시는 분을 위한 친절한 가이드입니다. 차근차근 따라하세요!

총 소요 시간: 약 **45분~1시간** (처음 한 번만)
한 번 해두면 다음부터는 `git push` 한 줄로 자동 배포돼요.

---

## 📋 준비물

이 폴더(`hunt-tracker`) 압축을 풀어서 원하는 곳에 두세요.
예: `C:\Users\내이름\Desktop\hunt-tracker` 또는 `~/Desktop/hunt-tracker`

---

## 1️⃣ Node.js 설치 (10분)

React 앱을 빌드하려면 Node.js가 필요해요.

1. https://nodejs.org/ 접속
2. **LTS 버전** (왼쪽 초록 버튼) 다운로드
3. 설치 (계속 "다음" 누르면 됨)
4. 설치 확인:
   - **Windows**: 시작 메뉴 → "cmd" 검색 → 명령 프롬프트 열기
   - **Mac**: 스포트라이트(⌘+Space) → "터미널" 검색 → 열기
   - 아래 명령어 입력:
     ```
     node -v
     ```
   - `v20.xx.x` 같은 게 나오면 성공!

---

## 2️⃣ 로컬에서 먼저 테스트해보기 (10분)

배포 전에 내 컴퓨터에서 잘 도는지 확인해요.

### 터미널/명령 프롬프트를 hunt-tracker 폴더에서 열기

**Windows**: 
- 파일 탐색기로 hunt-tracker 폴더 열기
- 주소창에 `cmd` 입력 후 엔터

**Mac**: 
- Finder에서 hunt-tracker 폴더 우클릭
- "폴더에서 새로운 터미널 열기" 클릭

### 명령어 실행 (한 줄씩 입력 후 엔터)

```bash
npm install
```
→ 필요한 라이브러리 자동 설치 (몇 분 걸림, `node_modules` 폴더가 생김)

```bash
npm run dev
```
→ 로컬 개발 서버 시작!

화면에 `Local: http://localhost:5173/` 같은 게 뜨면 브라우저에서 그 주소로 접속하세요. 앱이 떠야 정상입니다.

**중단하려면**: 터미널에서 `Ctrl + C` (Mac도 동일)

---

## 3️⃣ Git 설치 (5분)

코드를 GitHub에 올리려면 Git이 필요해요.

1. https://git-scm.com/ 접속 → 다운로드 → 설치 (옵션 다 기본값으로)
2. 설치 후 터미널을 **새로 열어서** 확인:
   ```
   git --version
   ```
   `git version 2.xx.x` 같은 게 나오면 성공

3. 처음 사용 시 본인 정보 등록 (한 번만):
   ```
   git config --global user.name "내이름"
   git config --global user.email "내이메일@example.com"
   ```

---

## 4️⃣ GitHub 가입 및 저장소 만들기 (10분)

1. https://github.com 접속 → **Sign up** (가입)
2. 이메일/비밀번호 입력하고 가입 완료
3. 로그인 후 우측 상단 **+** 클릭 → **New repository**
4. 입력:
   - **Repository name**: `hunt-tracker` (원하는 이름)
   - **Public** 선택 (Vercel 무료 플랜에선 Public이 편함)
   - 다른 옵션은 체크하지 말기 (README, .gitignore 등 추가 안 함)
5. **Create repository** 클릭
6. 다음 화면에서 나오는 주소를 복사해두세요:
   `https://github.com/내아이디/hunt-tracker.git`

---

## 5️⃣ 코드를 GitHub에 올리기 (10분)

터미널에서 `hunt-tracker` 폴더로 이동한 상태에서 한 줄씩 실행:

```bash
git init
```
```bash
git add .
```
```bash
git commit -m "first commit"
```
```bash
git branch -M main
```
```bash
git remote add origin https://github.com/내아이디/hunt-tracker.git
```
(⚠️ 위 줄은 본인의 GitHub 주소로 바꿔서 입력)

```bash
git push -u origin main
```

⚠️ 마지막 줄에서 GitHub 로그인 창이 뜰 거예요. 
- 브라우저에서 GitHub 로그인 → 권한 허용
- 또는 사용자명/비밀번호 (요즘은 토큰 필요할 수 있음 - 아래 "자주 막히는 부분" 참고)

성공하면 GitHub 저장소 페이지를 새로고침했을 때 파일들이 보일 거예요! 🎉

---

## 6️⃣ Vercel로 배포 (5분)

이제 진짜 배포할 차례!

1. https://vercel.com 접속 → **Sign Up**
2. **Continue with GitHub** 선택 (GitHub 계정으로 가입)
3. 가입 후 대시보드에서 **Add New...** → **Project** 클릭
4. GitHub 저장소 목록에서 `hunt-tracker` 옆 **Import** 클릭
5. 설정 화면이 나오는데:
   - **Framework Preset**: Vite (자동 감지될 거예요)
   - 나머지는 그대로 두기
6. **Deploy** 클릭
7. 1~2분 기다리면... 🎊

**축하해요! 배포 완료!**

`https://hunt-tracker-xxxx.vercel.app` 같은 URL이 생겼을 거예요. 이 URL을 친구한테 공유하면 됩니다!

---

## 🔄 코드 수정 후 재배포

앞으로 코드 수정하고 싶을 때:

```bash
git add .
git commit -m "어떤 변경했는지 메모"
git push
```

이것만 하면 Vercel이 **자동으로** 다시 배포해줘요. 1~2분 후 사이트가 업데이트됩니다.

---

## ❗ 자주 막히는 부분

### "npm: command not found" 또는 "git: command not found"
→ Node.js / Git 설치가 제대로 안 됨. 터미널 껐다 다시 켜보세요.

### "git push"가 안 됨 (Authentication failed)
→ GitHub 비밀번호 로그인은 더 이상 안 되고, **Personal Access Token** 필요해요.

**토큰 만드는 법**:
1. https://github.com/settings/tokens 접속
2. **Generate new token (classic)** 클릭
3. Note: 아무거나 (예: "hunt-tracker")
4. Expiration: No expiration 또는 원하는 기간
5. Select scopes에서 **repo** 체크
6. 아래 **Generate token** 클릭
7. 나오는 토큰을 **복사해서 메모장에 저장** (다시 못 봄!)
8. `git push` 할 때 비밀번호 자리에 이 토큰 붙여넣기

### Vercel 배포 후 화면이 하얗게 뜸
→ 빌드 에러일 가능성. Vercel 대시보드의 **Deployments** → 최근 배포 클릭 → **Build Logs** 확인

### 그 외 에러
→ 에러 메시지 그대로 복사해서 Claude한테 물어보세요!

---

## 💡 다음 단계 (선택사항)

- **도메인 연결**: 도메인 사서 `myapp.com` 같은 주소로 접속 가능
- **PWA화**: 폰 홈화면에 추가 가능한 앱처럼 만들기
- **데이터 클라우드 저장**: Firebase/Supabase 연동해서 여러 기기에서 데이터 공유

이런 거 하고 싶으면 또 물어봐주세요!

---

## 📝 메모: 폰에서도 사용하기

배포된 URL을 폰에서 열면 자동으로 모바일 뷰가 나와요. 
브라우저 메뉴에서 **"홈 화면에 추가"** 하면 앱 아이콘이 생겨서 앱처럼 쓸 수 있어요!

---

막히는 부분 있으면 에러 메시지 그대로 복사해서 알려주세요. 같이 풀어드릴게요! 💪
