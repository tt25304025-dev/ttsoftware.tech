# ඉක්මන් ආරම්භක මාර්ගෝපදේශය (Sinhala Quick Start)

නව පරිගණකයකින් (Home PC, School PC, හෝ වෙනත් පරිගණකයකින්) **Tech Titans Software** ව්‍යාපෘතිය ආරම්භ කිරීම සඳහා පහත පියවර අනුගමනය කරන්න.

## අවශ්‍ය මෘදුකාංග

- **Node.js** 24 හෝ ඊට වැඩි
- **pnpm** (`corepack enable` හෝ `npm install -g pnpm`)
- **Git**

## 1. පළමු වරට පරිගණකයේ සැකසීම (First-Time Setup)

```bash
git clone https://github.com/tt25304025-dev/ttsoftware.tech.git
cd ttsoftware.tech
pnpm install --frozen-lockfile
pnpm run setup:dev
```

`pnpm run setup:dev` මගින් ස්වයංක්‍රීයව:
- `.dev.vars` ගොනුව (local admin token එක සමඟ) සාදයි.
- Local D1 database migrations යොදයි.
- ආරක්ෂිත synthetic test දත්ත (seed data) ඇතුළත් කරයි.
- Local media ගොනු සකසයි.

## 2. වෙබ් අඩවිය සහ පරීක්ෂණ ආරම්භ කිරීම

```bash
pnpm run dev          # http://127.0.0.1:8787 හි local server ආරම්භ කරයි
pnpm test             # Worker unit/integration tests
pnpm run check        # සියලුම local checks පරීක්ෂා කරයි
```

Local `/admin` වෙත පිවිසීමට `.dev.vars` ගොනුවේ ඇති `LOCAL_ADMIN_TOKEN` භාවිතා කරන්න.

## 3. දෛනික Git වැඩපිළිවෙල (Daily Workflow)

වැඩ ආරම්භ කිරීමට පෙර:
```bash
git status
git switch main
git pull --ff-only
git switch -c feature/my-change
```

වැඩ අවසන් වූ පසු:
```bash
pnpm run check
git status
git add <changed-files>
git commit -m "Describe your change"
git push -u origin feature/my-change
```

## 4. පාසල් පරිගණක (School PC) ආරක්ෂිත උපදෙස්

- Production Cloudflare tokens හෝ `.dev.vars` ගොනු GitHub වෙත upload නොකරන්න.
- Shared/school පරිගණකයකින් ඉවත් වීමට පෙර `gh auth logout` කර browser/Git sessions වසන්න.
