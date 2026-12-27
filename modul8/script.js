// npx.cmd live-server
import { FilesetResolver, FaceDetector, ImageEmbedder } from
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.mjs";

const vision = await FilesetResolver.forVisionTasks(
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
);

let models = {
  "fullrange": "https://huggingface.co/litert-community/MediaPipe-FaceDetector-BlazeFace-Full-Range/resolve/main/blaze_face_full_range.tflite",
  "shortrange": "https://huggingface.co/litert-community/MediaPipe-FaceDetector-BlazeFace-Short-Range/resolve/main/blaze_face_short_range.tflite",
  "sparse-fullrange": "https://huggingface.co/litert-community/MediaPipe-FaceDetector-BlazeFace-Full-Range-Sparse/resolve/main/blaze_face_full_range_sparse.tflite",
  "imageEmbedder": "https://storage.googleapis.com/mediapipe-models/image_embedder/mobilenet_v3_small/float32/1/mobilenet_v3_small.tflite"
} //imageöbedder sayesinde resmi sayısal veriye donsuturucez

const imageEmbedder = await ImageEmbedder.createFromOptions(vision, {
  baseOptions: {
    modelAssetPath: models["imageEmbedder"],
  },
  runningMode: "IMAGE"
  //quantize:true
});

//ImageEmbedder.createFromOptions()Verdiğimiz ayarlara göre görüntüyü vektöre dönüştürecek model nesnesini oluşturur.

//JavaScript nesnesi (object) oluşturuyoruz. Model isimlerini anahtar, Hugging Face adreslerini ise değer olarak saklıyoruz.
//- fullrange: Daha uzaktaki yüzlerin tespiti için.
//- shortrange: Kameraya yakın yüzlerin tespiti için.
//- sparse-fullrange: Daha seyrek ağırlık yapısına sahip full-range model.
const faceDetector = await FaceDetector.createFromOptions(vision, {//FaceDetector nesnesi oluşturuyoruz. Bu nesne, yüz tespiti yapmak için kullanılacak.
  baseOptions: { //createFromOptions metoduna verilen seçenekler. Bu seçenekler, modelin nasıl çalışacağını belirler.
    modelAssetPath://mesela baseOptions içinde modelAssetPath özelliği, hangi modelin kullanılacağını belirler. models nesnesinden "fullrange" anahtarına karşılık gelen URL kullanılır.
      models["shortrange"],
    delegate: "GPU",//GPU kullanarak modelin çalıştırılmasını sağlar. Bu, modelin daha hızlı çalışmasını sağlar.
  },
  runningMode: "VIDEO",
  minDetectionConfidence: 0.5,
});

let sonVektor = 0
const esikKutu = document.getElementById("esik")
const esikYazi = document.getElementById("esik-deger")
const kaydet = document.getElementById("kaydet")
const isim = document.getElementById("isim")
const vektorYazi = document.getElementById("vektor")
const olcum = document.getElementById("olcum")
const durum = document.getElementById("durum")
const baslat = document.getElementById("baslat")
const video = document.getElementById("kamera")
const canvas = document.getElementById("tuval")//HTML sayfasındaki tuval (canvas) öğesini seçer ve canvas değişkenine atar. Bu tuval, video görüntüsünün üzerine çizim yapmak için kullanılacak.
const baglam = canvas.getContext("2d") //Video görüntüsünün üzerine tespit kutuları çizmek için kullanılan çizim ortamını hazırlar.Canvas üzerinde 2 boyutlu çizim yapacağımızı belirtir.
const durdur = document.getElementById("durdur")
const yuzEtiket = document.getElementById("yuz-etiket")

let kayitlar = {}

const kirpma = Object.assign(document.createElement('canvas'), {
  width: 224,
  height: 224
})

const kirpmaBaglam = kirpma.getContext('2d')
const sonuc = document.getElementById("sonuc")
const galeri = document.getElementById("galeri")
const temizle = document.getElementById("temizle")
const imgCanvas = document.getElementById("img-canva")
let stream = null//Kamera veya video akışını tutmak için kullanılan değişken. herhangi bir akıs atanmadıgı için null olarak başlatılır.
let animId = null;//animID, requestAnimationFrame ile başlatılan animasyon döngüsünün kimliğini tutmak için kullanılan değişken. Animasyon döngüsünü durdurmak için bu kimlik kullanılır.

function kutuCiz(yuzler) {//model tarafından tespit edilen yüzlerin bounding boxlarını ve keypointlerini çizmek için kullanılan fonksiyon. yuzler parametresi, tespit edilen yüzlerin bilgilerini içeren bir dizi (array) olmalı.
  if (!yuzler) return;//yuzler parametresi boş veya tanımsız ise fonksiyondan çıkılır. Bu, yüz tespiti yapılmadığında çizim yapılmamasını sağlar.

  baglam.save();//Mevcut çizim durumunu kaydeder. Bu, çizim sırasında yapılan değişikliklerin geri alınabilmesini sağlar.

  baglam.setTransform(//kamera koordinatlarını tuval koordinatlarına dönüştürmek için kullanılan dönüşüm matrisini ayarlar. Bu, yüz kutularının ve keypointlerin doğru konumda çizilmesini sağlar.
    1, 0,//x ekseninde ölçekleme ve döndürme için kullanılan değerler. 1, 0, 0, 1, 0, 0 şeklinde ayarlanırsa, dönüşüm yapılmaz ve çizim doğrudan tuval koordinatlarına yapılır.
    0, 1,
    0, 0
  );

  for (const yuz of yuzler) {//yuzler dizisindeki her bir yüz için döngü başlatılır. yuz değişkeni, her bir yüzün bilgilerini içerir.
    const k = yuz.boundingBox; //boundingBox ise modelin tespit ettiği yüzü çevreleyen dikdörtgenin koordinatlarını içerir.

    // Yüz kutusu
    const x = canvas.width -
      (k.originX + k.width) *
      (canvas.width / video.videoWidth);

    const y = k.originY *
      (canvas.height / video.videoHeight);

    const w = k.width *
      (canvas.width / video.videoWidth);

    const h = k.height *
      (canvas.height / video.videoHeight);

    baglam.strokeStyle = "#6ee7ff";//kutunun cizgi rengi
    baglam.lineWidth = 2; //cizginin kalınlıgı
    baglam.strokeRect(x, y, w, h);//İçi boş bir dikdörtgen çizer.

    // Güven skoru
    baglam.font = "20px Verdana";//Yazının boyutunu ve yazı tipini belirler.
    baglam.fillStyle = "red";

    baglam.fillText(//fillText(): Canvas üzerine yazı yazar.
      yuz.categories[0].score.toFixed(2),
      x,
      y - 8 //
    );

    /// 0.99------------------- y-8 y - 8 olma sebebi kutunun y ekseninde 8 br yukarı cııması yani ustte durması için
    //  |       .    .         |
    //  |       ------         |
    //score modelin guven tespiti dogrulugudur tespit edilenn ilk kategori categories[0]
    // Yüz noktaları

    baglam.fillStyle = "red";

    for (const nokta of yuz.keypoints) {//keypoints, modelin tespit ettiği temel yüz noktalarını içeren dizidir.
      const px = canvas.width -
        nokta.x * canvas.width;

      //FaceDetector toplam altı temel yüz noktası tespit eder.(sag sol goz, sag sol kulak, agız ,burun)
      const py = nokta.y * canvas.height;

      //nokta x ve nokta y  normalize edilmiş kordinatlar  01 degerlerini alırlar
      baglam.fillRect(px - 2, py - 2, 4, 4);//Her yüz noktası için 4×4 piksellik kırmızı bir kare çiziyoruz. Koordinatlardan 2 çıkarmamızın nedeni karenin merkezini yüz noktasına denk getirmek.
    }
  }

  baglam.restore();//Fonksiyonun başında baglam.save() kullanmıştık. Burada kaydettiğimiz çizim ayarlarını geri yüklüyoruz.
}

//reduce(), bir dizinin elemanlarını sırayla işleyerek tek bir sonuç elde etmemizi sağlayan dizi metodudur.
function enBuyukYuz(yuzler) {
  return yuzler.reduce((en, y) => (!en || y.boundingBox.width > en.boundingBox.width ? y : en), null)
}

function vektorCikar(yuz) {
  const k = yuz.boundingBox
  const kenar = Math.max(k.width, k.height) * 0.15
  const x = k.originX + k.width / 2 - kenar  //x eksenindeki yuzun orta nokrasını verir
  const y = k.originY + k.height / 2 - kenar

  kirpmaBaglam.drawImage(
    video,
    k.originX - k.width * 0.15,
    k.originY - k.height * 0.15,
    k.width * 1.30,
    k.height * 1.30,
    0, 0, 224, 224
  )



  const sonucEmb = imageEmbedder.embed(kirpma)
  return sonucEmb.embeddings[0].floatEmbedding
}

function benzerlikHesapla(a, b) {
  let nokta = 0
  let aUzun = 0
  let bUzun = 0

  for (let i = 0; i < a.length; i++) {
    nokta += a[i] * b[i]
    aUzun += a[i] * a[i]
    bUzun += b[i] * b[i]
  }

  return nokta / (Math.sqrt(aUzun) * Math.sqrt(bUzun))
}

function ciz() {//stream :kamera akısı yoksa video genişliği ve yüksekliği henuz oluşmadıysa 

  if (!stream || video.videoWidth === 0 || video.videoHeight === 0 || video.readyState < 2) {
    animId = requestAnimationFrame(ciz);
    return;
  }

  //requestAnimationGrame: bir sonraki ekran yeniden çiziminden hemen önce çalışacak bir geri çağırma işlevi planlayan ve animasyonları ekranınızın yenileme hızıyla senkronize tutan bir tarayıcı API'sidir
  baglam.setTransform(1, 0, 0, 1, 0, 0);//ile koordinat sistemini normal haline getiriyoruz

  baglam.clearRect(0, 0, canvas.width, canvas.height);//önceki goruntuyu temziliyoruz: görüntünün doğru çizilmesini sağlamak. için

  //clear rect ile Sol üst köşeden, yani (0,0) noktasından başlayarak Canvas'ın tamamını temizliyoruz. Böylece önceki yüz kutuları ve noktalar ekranda kalmıyor.

  // Ayna görüntüsü için yatay çevir
  baglam.setTransform(
    -canvas.width / video.videoWidth, 0, 0,
    canvas.height / video.videoHeight, canvas.width, 0
  );

  baglam.drawImage(video, 0, 0);

  // Yüz tespiti
  const detections = faceDetector.detectForVideo(video, performance.now());

  // detections.detections içinde boundingBox verileri var
  console.log(detections.detections);

  kutuCiz(detections.detections);

  if (Object.keys(kayitlar).length > 0 && detections.detections.length > 0) {

    let yuz = enBuyukYuz(detections.detections)
    let yuzVektor = vektorCikar(yuz)

    let key = Object.keys(kayitlar)[0]
    let kayitliVektor = kayitlar[key]

    let benzerlik = benzerlikHesapla(kayitliVektor, yuzVektor)
    let enYuksekBenzerlik = -1
    //enYuksekBenzerlik değişkenine -1 verdik çünkü kosinüs benzerliği 
    // -1 ile 1 arasında değer alır.
    let taninanKisi = ""
    //Henüz hangi kişinin tanınacağını bilmediğimiz için boş bir string oluşturduk.
    //  Karşılaştırma sırasında bu değişkene kişinin ismini atayacağız.
    for (const key of Object.keys(kayitlar)) {//bütün kaydedilen kişileri  sırayla alır
      let kayitliVektor = kayitlar[key]

      let benzerlik = benzerlikHesapla(kayitliVektor, yuzVektor)
      //yeni eklenen yerler
      if (benzerlik > enYuksekBenzerlik) {
        enYuksekBenzerlik = benzerlik
        taninanKisi = key
      }
    }

    if (enYuksekBenzerlik >= Number(esikKutu.value)) {
      durum.textContent = `${taninanKisi} tanindi`
    } else {
      durum.textContent = "Taninmayan kisi"
    }
  }
  //   console.log(benzerlik)
  //   if (benzerlik >= Number(esikKutu.value)) {
  //     durum.textContent = `${key} tanindi`
  //   } else {
  //     durum.textContent = "Taninmayan kisi"
  //   }
  // }

  //performance.now(): Video karesinin işlenmesi için kullanılan, milisaniye cinsinden zaman bilgis
  animId = requestAnimationFrame(ciz);//requestAnimationFrame() normal bir for veya while döngüsünden farklı olarak tarayıcının ekran yenileme zamanına uyum sağlar.
}

baslat.addEventListener("click", async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480, facingMode: "user" },
    });

    video.style.position = "static";
    video.srcObject = stream;
    video.style.width = "640px";
    video.style.height = "480px";

    await video.play();

    durdur.disabled = false;
    kaydet.disabled = false;

    ciz();

  } catch (err) {
    console.error(err);
  }
});

durdur.addEventListener("click", () => {

  if (animId !== null) {
    cancelAnimationFrame(animId);
    animId = null;
  }

  video.pause();

  if (stream) {
    stream.getTracks().forEach((track) => track.stop());
    stream = null;
  }

  video.srcObject = null;

  baglam.setTransform(1, 0, 0, 1, 0, 0);
  baglam.clearRect(0, 0, canvas.width, canvas.height);

  durdur.disabled = true;
  kaydet.disabled = true;
});

kaydet.addEventListener("click", () => {

  if (!stream || video.videoWidth === 0 || video.videoHeight === 0 || video.readyState < 2) {
    return;
  }

  const detections = faceDetector.detectForVideo(video, performance.now());

  // detections.detections içinde boundingBox verileri var
  //console.log(detections.detections);

  const yuz = enBuyukYuz(detections.detections);

  if (!yuz) {
    durum.textContent = "Yüz bulunamadı";
    return;
  }

  console.log(yuz);

  const vektor = vektorCikar(yuz);
  imgCanvas.src = kirpma.toDataURL("image/jpeg", 0.9);
  imgCanvas.hidden = false
  imgCanvas.width = 224
  imgCanvas.height = 224
  console.log(vektor);

  vektorYazi.textContent = vektor.length + " boyutlu vektör: " + vektor.slice(0, 5).map(v => v.toFixed(3)).join(", ") + " ...";

  console.log(isim.value)

  //performance.now(): Video karesinin işlenmesi için kullanılan, milisaniye cinsinden zaman bilgis

  let kisi = isim.value

  if (vektor && kisi) {
    kayitlar[kisi] = vektor
    yuzEtiket.textContent = kisi;
    console.log(`${kisi} yüz kaydedildi`);
    console.log(Object.keys(kayitlar));//yeni eklenen satir

  }
});
