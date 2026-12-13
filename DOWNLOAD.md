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

### تجربة نسخة الكمبيوتر على الآيباد عبر Wi-Fi
1. وصّل الكمبيوتر والآيباد بشبكة Wi-Fi نفسها.
2. شغّل المشروع على الكمبيوتر بهذا الأمر:

   ```bash
   npm run dev -- --host 0.0.0.0 --port 4174
   ```

3. إذا طلب Windows Firewall الإذن، اسمح بالوصول على الشبكات الخاصة فقط.
4. في PowerShell على الكمبيوتر نفّذ `ipconfig`، وابحث عن **IPv4 Address** تحت محول **Wi-Fi**.
5. على الآيباد افتح Safari واكتب `http://عنوان-IPv4-هنا:4174`، مع استبدال العبارة بعنوان الكمبيوتر الظاهر لك.

هذا للاختبار داخل الشبكة المحلية فقط؛ لا تفعّل تحويل المنافذ في الراوتر ولا تعرض خادم التطوير للإنترنت. إذا منعت شبكة الجامعة اتصال الأجهزة ببعضها، جرّب شبكة منزلية أو نقطة اتصال. الحساب المحلي يعمل عبر الكمبيوتر، لكن ملفات المكتبة والملاحظات المحفوظة في المتصفح تبقى على الجهاز الذي أضافها ولا تتزامن تلقائيًا.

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

### Test the computer copy on an iPad over Wi-Fi
1. Connect the computer and iPad to the same Wi-Fi network.
2. Start the project on the computer:

   ```bash
   npm run dev -- --host 0.0.0.0 --port 4174
   ```

3. If Windows Firewall asks, allow access on private networks only.
4. On the computer, run `ipconfig` in PowerShell and find **IPv4 Address** under the **Wi-Fi** adapter.
5. On the iPad, open Safari and enter `http://your-computer-ipv4:4174`, replacing the example with the address shown on the computer.

This is for testing on your local network only. Do not enable router port forwarding or expose the development server to the internet. If a campus network blocks device-to-device connections, try a home network or hotspot. The local account service runs on the computer, but library files and notes saved by the browser remain on the device that added them and do not sync automatically.
