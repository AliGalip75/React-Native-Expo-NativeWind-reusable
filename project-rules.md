# VaultNote - Project Architecture & Agent Rules

## 1. App Overview & Core Concept
- **Type:** Offline-first password manager. No backend servers.
- **Core Functionality:** Users log in with a single Master Password. Passwords are saved, categorized, and stored securely on the local device.
- **Data Persistence:** All data must be saved locally using `expo-sqlite` (Sync API).

## 2. Tech Stack & Dependencies
- **Framework:** React Native + Expo (Bare Workflow)
- **Routing:** Expo Router (File-based routing)
- **Styling:** NativeWind v4 + `react-native-reusables`
- **State Management:** Zustand
- **Database:** `expo-sqlite`
- **Encryption:** `react-native-quick-crypto`
- **IAP / Subscriptions:** `react-native-purchases` (RevenueCat)
- **Agent Rule:** Always check `package.json` before writing code. If a required library is missing for a specific task, suggest the installation command before proceeding.

## 3. Subscription & Monetization Model
- **No Ads.** Monetization is strictly through in-app purchases (RevenueCat).
- **Free Tier:** - Max 10 saved passwords.
  - Basic categories.
- **Pro Tier (Yearly Subscription & Lifetime OTP):**
  - Unlimited passwords.
  - Encrypted local backup/restore functionality.
- **Agent Rule:** When saving a new password, the agent MUST check the Zustand store for the user's Pro status and enforce the Free Tier limits. If the limit is reached, trigger the Paywall screen.

## 4. Security & Encryption Architecture (CRITICAL)
- **Algorithm:** AES-256-CBC.
- **Key Derivation:** PBKDF2 with SHA-256 (100,000 iterations).
- **Master Password:** The master key is derived from the user's master password. It MUST ONLY be stored in RAM (Zustand). NEVER write the raw master password or key to disk or AsyncStorage.
- **Database Storage:** - DO NOT use database-level encryption (like SQLCipher).
  - USE Field-Level Encryption. Encrypt specific columns (e.g., `title`, `username`, `password`, `notes`) before executing `INSERT`/`UPDATE`.
  - Storage format for encrypted text: `hex(iv):hex(ciphertext)`.
- **Search Limitation:** Since `title` and `username` are encrypted, `LIKE` queries in SQL cannot be used. Fetch all records, decrypt in RAM, and filter using standard JavaScript array methods.

## 5. Folder Structure & Screens
- `app/`: Expo Router screens.
  - `(auth)/lock.tsx`: Lock screen (Master Password / Biometrics).
  - `(main)/index.tsx`: Main dashboard / Password List.
  - `(main)/passwords/new.tsx`: Create password.
  - `(main)/passwords/[id].tsx`: View/Edit password.
  - `(main)/settings.tsx`: Settings & Backup.
  - `paywall.tsx`: RevenueCat Pro screen.
- `components/ui/`: react-native-reusables components.
- `lib/db/`: `schema.ts`, `database.ts` (SQLite logic).
- `lib/crypto/`: `encryption.ts` (Quick Crypto logic).
- `lib/store/`: `useVaultStore.ts` (Zustand).
- `lib/theme.ts`: Expo Router theme config.
- `global.css`: Global CSS variables for Tailwind.
- `tailwind.config.js`: Tailwind configuration.
- `hooks/`: Custom hooks.
- `utils/`: Utility functions.
- `constants/`: Constants.
- `assets/`: Assets.

## 6. Color & Theme Management (Strict Rules)

- **UI Components (Views, Texts, Buttons, etc.):** - DAİMA Tailwind sınıflarını (örn: `className="bg-background text-primary"`) kullan.
  - KESİNLİKLE inline renk (örn: `color: '#fff'`) veya eski usul StyleSheet tabanlı tema (örn: `useThemeColor` hook'u) kullanma.
  - `dark:` ön ekini KULLANMA. Renkler `global.css` içindeki CSS değişkenleri üzerinden otomatik olarak Dark/Light moduna geçer.

- **Expo Router & React Navigation Elements (Tab bars, Headers, ThemeProvider):**
  - Bu bileşenler `className` (Tailwind) kabul etmediği için (örn: `tabBarActiveTintColor`), buralarda DAİMA `lib/theme.ts` dosyasından import edilen `THEME` veya `NAV_THEME` objelerini kullan.

- **Adding New Colors:**
  - Yeni bir renk eklenecekse şu sırayı izle:
    1. `global.css` içine ekle (Light ve Dark bloklarına ayrı ayrı, HSL formatında).
    2. `tailwind.config.js` içindeki `colors` objesine ekle (Tailwind sınıfları için).
    3. `lib/theme.ts` dosyasına ekle (Light ve Dark bloklarına ayrı ayrı).