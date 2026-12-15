<div dir="rtl">

# ميسانورا | Maysanora

ثيم فاخر لمتاجر العناية بالبشرة والمكياج والعطور على منصة سلة. اسمه في سلة "ميسانورا"، والمتجر التجريبي في المعاينة اسمه "ميسان".

[![MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Salla](https://img.shields.io/badge/Salla-Twilight%20React-8c3b54)
![RTL](https://img.shields.io/badge/RTL-Arabic%20first-b8925a)

**[شاهد العرض الحي](https://amenalseady11.github.io/salla-theme-maysan/docs/)**

> العرض الحي صفحات ثابتة على GitHub Pages بمنتجات وأسعار وهمية، تعرض شكل الثيم وتجربة التسوق كاملة. الثيم الحقيقي يعمل داخل سلة ببيانات متجرك.

### صفحات المعاينة

| الصفحة | الرابط |
|---|---|
| الرئيسية | [index.html](https://amenalseady11.github.io/salla-theme-maysan/docs/) |
| القسم مع التصفية والترتيب | [category.html](https://amenalseady11.github.io/salla-theme-maysan/docs/category.html) |
| صفحة المنتج | [product-p1.html](https://amenalseady11.github.io/salla-theme-maysan/docs/product-p1.html) |
| السلة وملخص الطلب | [cart.html](https://amenalseady11.github.io/salla-theme-maysan/docs/cart.html) |
| صفحة 404 | [404.html](https://amenalseady11.github.io/salla-theme-maysan/docs/404.html) |

## ليش ميسان؟

- **مصمم لمتاجر الجمال**: ألوان توت وذهبي هادئة، خط El Messiri للعناوين، صور مقوسة، وحركة ناعمة عند التمرير.
- **12 عنصر للصفحة الرئيسية خاصة بالثيم**، يضيفها التاجر ويعدلها من محرر الثيمات بدون كود:
  شريط كوبون الخصم، الواجهة الرئيسية، أقسام بالصور، بنرات عروض، تسوّق الإطلالة، قبل وبعد، روتين بخطوات مع زر «أضيفي الروتين كامل»، اختبار «اعرفي نوع بشرتك»، عرض بعدّاد تنازلي، الأسئلة الشائعة، فروعنا، ومزايا المتجر.
- **سلة جانبية** مع شريط الشحن المجاني ومنتج مقترح، و**تبويبات وصف المنتج** (الوصف، طريقة الاستخدام، المكونات، الشحن). كل وحدة منها تنطفي وتشتغل من الإعدادات.
- **خمس مجموعات ألوان جاهزة**: توت، شامبانيا، مريمية، وردي، ليلي.
- **مبني على قالب رائد الرسمي من سلة (نسخة React)**، فيحصل على كل مزاياه: القائمة، الفلاتر، خيارات المنتج، السلة، حساب العميل، المدونة والوضع الداكن.
- **عربي أولًا ومن اليمين لليسار**، ويدعم الإنجليزية من نفس الكود.

## الملفات اللي يضيفها الثيم فوق رائد

| الملف | وش فيه |
| --- | --- |
| `twilight.json` | اسم الثيم، مجموعات الألوان، الإعدادات، وتعريف العناصر الـ 12 |
| `app/components/maysan/` | مكونات React للعناصر والسلة الجانبية وتبويبات الوصف |
| `app/router.tsx` | تسجيل العناصر في الصفحة الرئيسية |
| `app/styles/06-theme/_maysan.scss` | شكل الثيم كامل |
| `app/lib/maysan.ts` و `app/hooks/useSelectedProducts.ts` | دوال مساعدة وجلب المنتجات المختارة |
| `locales/` | النصوص بالعربي والإنجليزي |
| `tests/` | اختبارات العناصر الجديدة |
| `docs/` | العرض الحي على GitHub Pages |

## التشغيل محليًا

تحتاج Node.js ‏22.22.2 أو أحدث (أو 24.15.0+) و pnpm 10، و [Salla CLI](https://docs.salla.dev/twilight/react/local-development/cli-commands).

```bash
git clone https://github.com/amenalseady11/salla-theme-maysan.git
cd salla-theme-maysan
pnpm install
salla theme dev
```

## الرفع على سلة

1. سجّل في [بوابة شركاء سلة](https://salla.partners) واربط حسابك بـ GitHub.
2. خلّ مستودع الثيم هو الـ remote للمجلد، وسجّل الدخول: `salla login`.
3. من مجلد الثيم: `salla theme publish`. سلة تبني الثيم من آخر commit مرفوع وتراجعه قبل النشر.

يحتاج النشر أربع صور للثيم على الأقل وتصنيفًا وسعرًا، حسب [شروط سلة](https://docs.salla.dev/twilight/react/local-development/publish).

## التحقق بعد أي تعديل

`pnpm build` ثم `pnpm typecheck` ثم `pnpm test` ثم `pnpm check:manifest`.

## الصور والترخيص

صور العرض الحي من Pexels برخصة Pexels (مجانية للاستخدام التجاري)، وتظهر في مجلد `docs` فقط، ومصادرها في [docs/CREDITS.md](docs/CREDITS.md). الثيم نفسه لا يحتوي صورًا، وعلى التاجر استخدام صور منتجاته.

الكود MIT. الثيم مبني على [Raed React](https://github.com/SallaApp/theme-raed-react) من سلة (رخصة MIT، وحقوقه محفوظة في ملف `LICENSE`). هذا مشروع مستقل وليس ثيمًا رسميًا من سلة.

</div>

---

**Maysan** is a premium beauty, skincare and fragrance theme for Salla, built on Salla's Raed React starter. It adds 12 home blocks, a side cart, product description tabs and five colour schemes. [Live demo](https://amenalseady11.github.io/salla-theme-maysan/docs/) (static preview with placeholder products). Demo photos are from Pexels, see [docs/CREDITS.md](docs/CREDITS.md). MIT licensed.
