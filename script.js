const form = document.getElementById("form");
const girdi = document.getElementById("sehir");
const buton = form.querySelector("button");
const mesaj = document.getElementById("mesaj");
const sonuc = document.getElementById("sonuc");

// Open-Meteo hava kodlarının Türkçe karşılıkları
const DURUMLAR = {
  0: "Açık", 1: "Çoğunlukla açık", 2: "Parçalı bulutlu", 3: "Kapalı",
  45: "Sisli", 48: "Kırağılı sis",
  51: "Hafif çisenti", 53: "Çisenti", 55: "Yoğun çisenti",
  56: "Dondurucu çisenti", 57: "Yoğun dondurucu çisenti",
  61: "Hafif yağmur", 63: "Yağmur", 65: "Şiddetli yağmur",
  66: "Dondurucu yağmur", 67: "Şiddetli dondurucu yağmur",
  71: "Hafif kar", 73: "Kar", 75: "Yoğun kar", 77: "Kar taneleri",
  80: "Hafif sağanak", 81: "Sağanak", 82: "Şiddetli sağanak",
  85: "Kar sağanağı", 86: "Yoğun kar sağanağı",
  95: "Gök gürültülü fırtına", 96: "Dolulu fırtına", 99: "Şiddetli dolulu fırtına"
};

// Adresten JSON verisi çeker
async function veriAl(adres) {
  const yanit = await fetch(adres);
  if (!yanit.ok) throw new Error("Servis hatası: " + yanit.status);
  return yanit.json();
}

// Şehir adından koordinat bulur
async function sehirBul(ad) {
  const adres = "https://geocoding-api.open-meteo.com/v1/search"
    + "?count=1&language=tr&name=" + encodeURIComponent(ad);
  const veri = await veriAl(adres);
  return veri.results ? veri.results[0] : null;
}

// Koordinata göre anlık hava durumunu getirir
async function havaGetir(enlem, boylam) {
  const adres = "https://api.open-meteo.com/v1/forecast"
    + "?latitude=" + enlem + "&longitude=" + boylam
    + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code";
  const veri = await veriAl(adres);
  return veri.current;
}

function yaz(id, metin) {
  document.getElementById(id).textContent = metin;
}

form.addEventListener("submit", async (olay) => {
  olay.preventDefault();
  const ad = girdi.value.trim();
  if (!ad) return;

  buton.disabled = true;
  sonuc.hidden = true;
  mesaj.textContent = "Yükleniyor...";

  try {
    const sehir = await sehirBul(ad);
    if (!sehir) {
      mesaj.textContent = "Şehir bulunamadı.";
      return;
    }

    const hava = await havaGetir(sehir.latitude, sehir.longitude);
    yaz("yer", [sehir.name, sehir.country].filter(Boolean).join(", "));
    yaz("sicaklik", Math.round(hava.temperature_2m) + "°C");
    yaz("durum", DURUMLAR[hava.weather_code] || "Bilinmiyor");
    yaz("hissedilen", Math.round(hava.apparent_temperature) + "°C");
    yaz("nem", "%" + hava.relative_humidity_2m);
    yaz("ruzgar", hava.wind_speed_10m + " km/sa");
    sonuc.hidden = false;
    mesaj.textContent = "";
  } catch (hata) {
    console.error(hata);
    mesaj.textContent = "Veri alınamadı. İnternet bağlantını kontrol edip tekrar dene.";
  } finally {
    buton.disabled = false;
  }
});
