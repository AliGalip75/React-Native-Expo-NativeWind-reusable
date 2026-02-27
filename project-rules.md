# Project Rules (VaultNote)

## 1. Color & Theme Management (Strict Rules)

- **UI Components (Views, Texts, Buttons, etc.):** - DAİMA Tailwind sınıflarını (örn: `className="bg-background text-primary"`) kullan.
  - KESİNLİKLE inline renk (örn: `color: '#fff'`) veya eski usul StyleSheet tabanlı tema (örn: `useThemeColor` hook'u) kullanma.
  - `dark:` ön ekini KULLANMA. Renkler `global.css` içindeki CSS değişkenleri üzerinden otomatik olarak Dark/Light moduna geçer.

- **Expo Router & React Navigation Elements (Tab bars, Headers, ThemeProvider):**
  - Bu bileşenler `className` (Tailwind) kabul etmediği için (örn: `tabBarActiveTintColor`), buralarda DAİMA `lib/theme.ts` dosyasından import edilen `THEME` veya `NAV_THEME` objelerini kullan.

- **Adding New Colors:**r
  - Yeni bir renk eklenecekse şu sırayı izle:
    1. `global.css` içine ekle (Light ve Dark bloklarına ayrı ayrı, HSL formatında).
    2. `tailwind.config.js` içindeki `colors` objesine ekle (Tailwind sınıfları için).
    3. `lib/theme.ts` dosyasına ekle (Light ve Dark bloklarına ayrı ayrı).