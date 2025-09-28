# 🛒 Ecommerce API

مشروع ecommerce متكامل مبني باستخدام NestJS مع TypeScript، يحتوي على جميع الميزات الأساسية للتجارة الإلكترونية.

## ✨ الميزات

### 🔐 المصادقة والتفويض
- تسجيل الدخول والخروج باستخدام JWT
- نظام أدوار (Admin, User, Seller)
- حماية المسارات والموارد

### 👥 إدارة المستخدمين
- إنشاء وتحديث ملفات المستخدمين
- إدارة الأدوار والصلاحيات
- معلومات العنوان والتفاصيل الشخصية

### 📦 إدارة المنتجات
- إنشاء وتحديث المنتجات
- نظام الفئات والتصنيفات
- البحث والفلترة المتقدمة
- إدارة المخزون والمبيعات

### 🛍️ سلة التسوق
- إضافة وإزالة المنتجات
- تحديث الكميات
- حساب التكلفة الإجمالية

### 📋 إدارة الطلبات
- إنشاء الطلبات من السلة
- تتبع حالة الطلبات
- إدارة عناوين الشحن

### 💳 نظام الدفع
- معالجة المدفوعات
- دعم طرق دفع متعددة
- نظام الاسترداد

### 📚 التوثيق
- توثيق Swagger شامل
- أمثلة على جميع الـ APIs
- اختبار مباشر للـ APIs

## 🚀 البدء السريع

### المتطلبات
- Node.js (v18 أو أحدث)
- MongoDB
- npm أو yarn

### التثبيت

1. **استنساخ المشروع**
```bash
git clone <repository-url>
cd ecommerce-api
```

2. **تثبيت التبعيات**
```bash
npm install
```

3. **إعداد متغيرات البيئة**
```bash
cp .env.example .env
```

قم بتحديث ملف `.env` بالقيم المناسبة:
```env
DATABASE_URL=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
PORT=3000
NODE_ENV=development
```

4. **تشغيل المشروع**
```bash
# وضع التطوير
npm run start:dev

# وضع الإنتاج
npm run start:prod
```

5. **الوصول إلى التوثيق**
افتح المتصفح وانتقل إلى: `http://localhost:3000/api/docs`

## 📚 توثيق Swagger UI المتكامل

### 🎯 الوصول إلى التوثيق
بعد تشغيل المشروع، يمكنك الوصول إلى توثيق Swagger UI الشامل على:

**🔗 رابط التوثيق**: `http://localhost:3000/api/docs`

### ✨ ميزات التوثيق المتقدمة

#### 🌍 دعم متعدد اللغات
- **العربية والإنجليزية**: جميع الأوصاف متاحة باللغتين
- **أمثلة محلية**: أمثلة واقعية مناسبة للبيئة المحلية

#### 🔧 ميزات تفاعلية
- **اختبار مباشر**: جرب جميع الـ APIs مباشرة من المتصفح
- **مصادقة تلقائية**: حفظ JWT tokens للطلبات المحمية
- **فلترة ذكية**: البحث السريع في الـ APIs
- **أمثلة مفصلة**: أمثلة شاملة للطلبات والاستجابات

#### 📋 فئات الـ API المنظمة
- 🔐 **Authentication**: تسجيل الدخول والمصادقة
- 👥 **User Management**: إدارة المستخدمين والأدوار
- 📦 **Product Management**: إدارة المنتجات والفئات
- 🛒 **Shopping Cart**: إدارة سلة التسوق
- 📋 **Order Management**: معالجة الطلبات والتتبع
- 💳 **Payment Processing**: معالجة المدفوعات والاسترداد

### 🚀 كيفية الاستخدام

#### 1. تسجيل الدخول
```
POST /auth/login
{
  "email": "ahmed.mohamed@example.com",
  "password": "SecurePass123!"
}
```

#### 2. استخدام Token
بعد الحصول على JWT token، استخدم زر "Authorize" في أعلى Swagger UI وأدخل:
```
Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

#### 3. اختبار الـ APIs
- اختر أي endpoint من القائمة
- انقر على "Try it out"
- أدخل البيانات المطلوبة
- انقر على "Execute" لرؤية النتيجة

### 📊 أمثلة على الاستجابات

#### تسجيل مستخدم جديد
```json
{
  "message": "User registered successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "ahmed.mohamed@example.com",
    "firstName": "أحمد",
    "lastName": "محمد",
    "phone": "+966501234567",
    "role": "CUSTOMER",
    "isActive": true,
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z"
  }
}
```

#### تسجيل الدخول
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "ahmed.mohamed@example.com",
    "firstName": "أحمد",
    "lastName": "محمد",
    "role": "CUSTOMER"
  }
}
```

## 📁 هيكل المشروع

```
src/
├── common/                 # المكونات المشتركة
│   ├── decorators/         # الديكورات المخصصة
│   ├── filters/           # معالجات الأخطاء
│   ├── guards/            # الحمايات
│   ├── interceptors/      # المعترضات
│   └── pipes/             # الأنابيب
├── config/                # ملفات التكوين
├── modules/               # وحدات التطبيق
│   ├── auth/              # المصادقة
│   ├── users/             # المستخدمين
│   ├── categories/        # الفئات
│   ├── products/          # المنتجات
│   ├── cart/              # سلة التسوق
│   ├── orders/            # الطلبات
│   └── payments/          # المدفوعات
├── types/                 # تعريفات الأنواع
└── main.ts               # نقطة البداية
```

## 🔧 التقنيات المستخدمة

- **NestJS** - إطار عمل Node.js
- **TypeScript** - لغة البرمجة
- **MongoDB** - قاعدة البيانات
- **Mongoose** - ODM لـ MongoDB
- **JWT** - للمصادقة
- **Swagger** - للتوثيق
- **Class Validator** - للتحقق من البيانات
- **Passport** - للمصادقة

## 📋 APIs المتاحة

### 🔐 المصادقة
- `POST /auth/register` - تسجيل مستخدم جديد
- `POST /auth/login` - تسجيل الدخول
- `GET /auth/profile` - الحصول على الملف الشخصي

### 👥 المستخدمين
- `GET /users` - قائمة المستخدمين (Admin)
- `GET /users/:id` - تفاصيل مستخدم
- `PATCH /users/:id` - تحديث مستخدم
- `DELETE /users/:id` - حذف مستخدم (Admin)

### 📦 الفئات
- `GET /categories` - قائمة الفئات
- `POST /categories` - إنشاء فئة جديدة
- `GET /categories/:id` - تفاصيل فئة
- `PATCH /categories/:id` - تحديث فئة
- `DELETE /categories/:id` - حذف فئة

### 🛍️ المنتجات
- `GET /products` - قائمة المنتجات مع الفلترة
- `POST /products` - إنشاء منتج جديد
- `GET /products/:id` - تفاصيل منتج
- `PATCH /products/:id` - تحديث منتج
- `DELETE /products/:id` - حذف منتج

### 🛒 سلة التسوق
- `GET /cart` - محتويات السلة
- `POST /cart/add` - إضافة منتج للسلة
- `PATCH /cart/items/:itemId` - تحديث كمية منتج
- `DELETE /cart/items/:itemId` - إزالة منتج من السلة
- `DELETE /cart/clear` - تفريغ السلة

### 📋 الطلبات
- `GET /orders` - قائمة الطلبات
- `POST /orders` - إنشاء طلب جديد
- `POST /orders/from-cart` - إنشاء طلب من السلة
- `GET /orders/:id` - تفاصيل طلب
- `PATCH /orders/:id` - تحديث طلب
- `PATCH /orders/:id/cancel` - إلغاء طلب

### 💳 المدفوعات
- `GET /payments` - قائمة المدفوعات
- `POST /payments` - إنشاء دفعة جديدة
- `GET /payments/:id` - تفاصيل دفعة
- `PATCH /payments/:paymentId/refund` - استرداد دفعة

## 🧪 الاختبار

```bash
# اختبارات الوحدة
npm run test

# اختبارات التكامل
npm run test:e2e

# تغطية الاختبارات
npm run test:cov
```

## 🚀 النشر

### استخدام Docker

```bash
# بناء الصورة
docker build -t ecommerce-api .

# تشغيل الحاوية
docker run -p 3000:3000 ecommerce-api
```

### النشر على الخادم

```bash
# بناء المشروع
npm run build

# تشغيل الإنتاج
npm run start:prod
```

## 📝 أمثلة على الاستخدام

### تسجيل مستخدم جديد
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### تسجيل الدخول
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### إنشاء منتج جديد
```bash
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "iPhone 15 Pro",
    "description": "Latest iPhone with advanced features",
    "price": 999.99,
    "category": "CATEGORY_ID",
    "stock": 100
  }'
```

## 🤝 المساهمة

1. Fork المشروع
2. إنشاء فرع للميزة الجديدة (`git checkout -b feature/AmazingFeature`)
3. Commit التغييرات (`git commit -m 'Add some AmazingFeature'`)
4. Push إلى الفرع (`git push origin feature/AmazingFeature`)
5. فتح Pull Request

## 📄 الرخصة

هذا المشروع مرخص تحت رخصة MIT - راجع ملف [LICENSE](LICENSE) للتفاصيل.

## 📞 الدعم

إذا واجهت أي مشاكل أو لديك أسئلة، يرجى فتح issue في GitHub.

## 🙏 شكر وتقدير

- [NestJS](https://nestjs.com/) - إطار العمل الرائع
- [MongoDB](https://www.mongodb.com/) - قاعدة البيانات
- [Swagger](https://swagger.io/) - التوثيق

---

**ملاحظة**: هذا المشروع مخصص للأغراض التعليمية والتطوير. تأكد من تحديث جميع المفاتيح السرية والمتغيرات الحساسة قبل النشر في الإنتاج.