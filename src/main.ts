import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Enable CORS
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Ecommerce API')
    .setDescription(`## 🛍️ Ecommerce API Documentation

### نظام التجارة الإلكترونية الشامل

هذا الـ API يوفر جميع الوظائف المطلوبة لإدارة متجر إلكتروني كامل، ويتضمن:

- **🔐 نظام المصادقة**: تسجيل الدخول والخروج وإدارة المستخدمين
- **👥 إدارة المستخدمين**: إدارة حسابات العملاء والبائعين والإداريين
- **📦 إدارة المنتجات**: إضافة وتعديل وحذف المنتجات مع الصور والأوصاف
- **📂 إدارة الفئات**: تنظيم المنتجات في فئات وفئات فرعية
- **🛒 سلة التسوق**: إضافة وإدارة عناصر السلة
- **📋 إدارة الطلبات**: معالجة الطلبات وتتبع حالة التسليم
- **💳 نظام الدفع**: دمج بوابات الدفع ومعالجة المدفوعات

### الأدوار والصلاحيات
- **Admin**: صلاحيات كاملة على النظام
- **Seller**: إدارة منتجاته فقط
- **Customer**: تسوق وطلبات

### التوثيق متاح باللغة العربية والإنجليزية

---

### Authentication
استخدم endpoint /auth/login للحصول على JWT token، ثم استخدمه في header:
\`Authorization: Bearer <token>\``)
    .setVersion('1.0.0')
    .setContact(
      'Ecommerce API Team',
      'https://github.com/your-repo',
      'support@ecommerce-api.com'
    )
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3000', 'Development server')
    .addServer('https://api.ecommerce.com', 'Production server')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth'
    )
    .addTag('auth', '🔐 Authentication & Authorization')
    .addTag('users', '👥 User Management')
    .addTag('products', '📦 Product Management')
    .addTag('categories', '📂 Category Management')
    .addTag('cart', '🛒 Shopping Cart')
    .addTag('orders', '📋 Order Management')
    .addTag('payments', '💳 Payment Processing')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'none',
      filter: true,
      showRequestHeaders: true,
      tryItOutEnabled: true,
    },
    customSiteTitle: 'Ecommerce API Documentation',
    customfavIcon: '/favicon.ico',
    customCss: `
      .swagger-ui .topbar { background-color: #2c3e50; }
      .swagger-ui .topbar .download-url-wrapper { display: none; }
      .swagger-ui .info .title { color: #2c3e50; }
      .swagger-ui .scheme-container { background: #f8f9fa; padding: 10px; border-radius: 5px; }
    `,
  });

  const port = configService.get('app.port');
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
}
bootstrap();
