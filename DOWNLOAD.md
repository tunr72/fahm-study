# طريقة تنزيل فهم وتشغيله | Download and run Fahm

## العربية

### تنزيل المشروع
1. افتح [مستودع فهم على GitHub](https://github.com/tunr72/fahm-study).
2. اضغط **Code** ثم **Download ZIP**.
3. بعد اكتمال التنزيل، فك ضغط الملف في مجلد تختاره.

يمكن تنزيل الدليلين منفصلين من مجلد [`manuals`](https://github.com/tunr72/fahm-study/tree/main/manuals).

### تشغيل الموقع على الكمبيوتر
1. ثبّت [Node.js 24 أو أحدث](https://nodejs.org/).
2. افتح Terminal أو PowerShell داخل مجلد المشروع الذي فككت ضغطه.
3. نفّذ:

   ```bash
   npm install
   npm run dev
   ```

4. افتح العنوان الذي يظهر في الطرفية، وغالبًا `http://127.0.0.1:4173`.

يطبّق أمر التشغيل ترحيلات قاعدة البيانات المحلية تلقائيًا. الحسابات والملفات محلية على جهازك، ولا تُنشئ حسابًا مشتركًا على الموقع المنشور.

تحتاج مزايا الذكاء الاصطناعي إلى إعداد مفتاح OpenRouter. تنزيل المشروع لا يضمّن مفتاحًا سريًا. بعض المحتوى والميزات المحفوظة محليًا تعمل دون اتصال بعد تحميلها، أما الذكاء الاصطناعي فيحتاج اتصالًا بالإنترنت.

## English

### Download the project
1. Open the [Fahm GitHub repository](https://github.com/tunr72/fahm-study).
2. Select **Code**, then **Download ZIP**.
3. When the download finishes, extract the ZIP into a folder.

You can download the two manuals separately from the [`manuals` folder](https://github.com/tunr72/fahm-study/tree/main/manuals).

### Run the website on a computer
1. Install [Node.js 24 or later](https://nodejs.org/).
2. Open Terminal or PowerShell in the extracted project folder.
3. Run:

   ```bash
   npm install
   npm run dev
   ```

4. Open the address printed in the terminal, usually `http://127.0.0.1:4173`.

The dev command applies local database migrations automatically. Accounts and files stay local to your device; this does not create an account on the hosted website.

AI features require an OpenRouter API key. The download does not include any secret key. Some locally stored content and features work offline after they have been downloaded; AI features require an internet connection.
