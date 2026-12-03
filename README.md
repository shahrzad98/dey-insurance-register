# فرم ثبت‌نام نمایندگان بیمه دی

## راه‌اندازی پروژه

1. نسخهٔ `20.19+` از شاخهٔ Node.js 20 یا نسخهٔ `22.12` به بالا را نصب کنید.
2. در ریشهٔ پروژه، کنار `package.json`، می‌توانید فایل `.env.local` را با محتوای زیر بسازید.

   ```dotenv
   VITE_API_BASE_URL=https://stage-api.sanaap.co
   ```

   `VITE_API_BASE_URL` آدرس پایهٔ API است. اگر این متغیر تنظیم نشود، پروژه از همین آدرس پیش‌فرض استفاده می‌کند. پس از تغییر فایل، سرور توسعه را دوباره راه‌اندازی کنید.

3. وابستگی‌ها را نصب کنید و سرور توسعه را اجرا کنید.

   ```sh
   npm ci
   npm run dev
   ```

4. آدرس نمایش‌داده‌شده در ترمینال را باز کنید. آدرس پیش‌فرض `http://localhost:5173` است.

## پروکسی API برای رفع CORS

در محیط توسعه، فرانت‌اند درخواست‌های API را با پیشوند `/api-proxy` به همان میزبان و پورت Vite می‌فرستد. پروکسی تعریف‌شده در `vite.config.ts` این پیشوند را حذف می‌کند و درخواست را از سمت سرور به آدرس `VITE_API_BASE_URL` می‌فرستد. برای نمونه، مسیر `/api-proxy/base/provinces_wop/` به `https://stage-api.sanaap.co/base/provinces_wop/` هدایت می‌شود. از دید مرورگر، درخواست به همان مبدأ صفحه ارسال می‌شود و به مجوز CORS از API نیاز ندارد.

برای ساخت خروجی انتشار در پوشهٔ `dist`، دستور `npm run build` را اجرا کنید. در این خروجی، مرورگر مستقیماً به آدرس پایهٔ API که هنگام ساخت تنظیم شده متصل می‌شود. اگر مبدأ فرانت‌اند و API متفاوت است، سرور API باید مبدأ فرانت‌اند را در تنظیمات CORS مجاز کند. در صورت استفاده از پروکسی معکوس روی سرور میزبان، مسیر پروکسی را به‌عنوان `VITE_API_BASE_URL` هنگام ساخت تنظیم کنید.

## فناوری‌های استفاده‌شده

- **Mantine** برای کامپوننت‌های رابط کاربری
- **Tailwind CSS** برای استایل‌دهی و چیدمان
- **TanStack Query** برای مدیریت درخواست‌های API و کش داده‌ها
- **React Hook Form** برای مدیریت وضعیت و اعتبارسنجی فرم

## React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)
