# Yüz Tanıma Sistemi

Bilgisayarlı görü (Computer Vision) ve derin öğrenme modelleri kullanılarak geliştirilen, tarayıcı tabanlı bir yüz tespiti ve tanıma uygulamasıdır.

Kamera üzerinden alınan görüntüler MediaPipe Face Detector ile analiz edilir. Tespit edilen yüzler MobileNet V3 Small modeli kullanılarak sayısal özellik vektörlerine dönüştürülür. Kaydedilen yüzler ile anlık görüntüler kosinüs benzerliği yöntemiyle karşılaştırılır.

## Özellikler

- Gerçek zamanlı yüz tespiti
- Yüz noktalarının görselleştirilmesi
- Yüz görüntülerinden özellik çıkarımı (Image Embedding)
- İsim bazlı yüz kaydı
- Birden fazla kayıtlı kişinin karşılaştırılması
- Kosinüs benzerliği ile yüz tanıma
- Ayarlanabilir benzerlik eşiği
- GPU destekli yüz tespiti

## Kullanılan Teknolojiler

| Teknoloji | Kullanım Amacı |
| --- | --- |
| HTML & CSS | Kullanıcı arayüzü |
| JavaScript | Uygulama mantığı |
| MediaPipe Tasks Vision | Bilgisayarlı görü |
| BlazeFace Short Range | Yüz tespiti |
| MobileNet V3 Small | Özellik çıkarımı |
| Cosine Similarity | Vektör karşılaştırma |
| Canvas API | Görüntü işleme ve görselleştirme |

## Çalışma Mantığı

1. Kamera üzerinden görüntü alınır.
2. Görüntüdeki yüzler tespit edilir.
3. Seçilen yüz 224×224 piksel boyutuna dönüştürülür.
4. Image Embedder ile özellik vektörü oluşturulur.
5. Yüz vektörü kişi ismiyle kaydedilir.
6. Anlık yüz vektörü kayıtlı vektörlerle karşılaştırılır.
7. Benzerlik eşiğine göre tanıma sonucu gösterilir.

## Projeyi Çalıştırma

Terminal üzerinden aşağıdaki komut çalıştırılır:

```bash
npx live-server
```

## Projenin Amacı

Bilgisayarlı görü, görüntülerden özellik çıkarımı ve vektör benzerliği yöntemlerinin gerçek zamanlı bir uygulama üzerinde deneyimlenmesidir.

Bu proje eğitim ve prototip geliştirme amacıyla hazırlanmıştır. Profesyonel bir biyometrik kimlik doğrulama sistemi değildir.

Yüz kayıtları oturum süresince bellekte tutulmaktadır.

**Eğitmen:**
- [Muhammet Öztürk](https://github.com/MuhammetOzturk)

  
**Katkı Sağlayanlar:**

- [Selin Bıçakçı](https://github.com/selinb75)
- [Semih Altınay](https://github.com/semihaltinay)
- [İbrahim Halil Soydan](https://github.com/ibrahimhalilsoydan)
- [Yusuf Koç](https://github.com/YusufKOC2022)
- [Ali Cansu](https://github.com/)
- [Rümeysa Aydın](https://github.com/)

## Proje Demosu
<img width="1862" height="968" alt="Ekran görüntüsü 2026-12-27 173210" src="https://github.com/user-attachments/assets/a9ad1590-a800-4808-8570-65ab457a8c28" />



