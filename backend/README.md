# Kampüs Etkinlik - Backend API

Bu proje, Node.js ve Express kullanılarak geliştirilmiş bir Event Management (Etkinlik Yönetimi) API servisidir.

## Çalıştırma Komutları

Bağımlılıkları yüklemek ve projeyi başlatmak için backend klasörü içinde şu komutları çalıştırın:

npm install
npm run dev

## Environment Variables (.env)

Projenin çalışması için 'backend' klasörü içinde '.env' dosyası bulunmalıdır .

env
PORT=3000

## REST Sözleşmesi

## REST Sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GET** | /events | Listeyi getir (Arama ve kategori filtreleme ile) | 200 | — | Çalışıyor |
| **GET** | /events/upcoming | Gelecek etkinlikleri listele | 200 | — | Çalışıyor |
| **GET** | /events/:id | Tek etkinlik getir | 200 | 404 | Bu sprint |
| **POST** | /events | Yeni etkinlik oluştur | 201 | 400 | Bu sprint |
| **PATCH** | /events/:id | Etkinliği güncelle | 200 | 400, 404 | Çalışıyor |
| **DELETE** | /events/:id | Etkinliği sil | 204 | 404 | Çalışıyor |