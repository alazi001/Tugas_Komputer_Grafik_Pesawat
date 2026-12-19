// ============================================================
// Tugas Komputer Grafik (SIF509)
// Transformasi Geometri 2D pada objek pesawat sederhana (p5.js)
// ------------------------------------------------------------
// Kontrol keyboard:
//   W A S D : translasi (gerak atas, kiri, bawah, kanan)
//   R       : rotasi (tahan untuk memutar searah jarum jam)
//   + / -   : skala (perbesar / perkecil)
//   X       : refleksi (cermin) horizontal, tekan lagi untuk kembali
//   H       : shearing horizontal (kemiringan), tekan lagi untuk kembali
//   SPASI   : reset semua transformasi
// ============================================================

// ---------- State transformasi ----------
let posX, posY;          // translasi (posisi pusat pesawat)
let sudut = 0;           // rotasi (radian)
let skala = 1;           // faktor skala
let cermin = 1;          // 1 = normal, -1 = dicerminkan horizontal
let shearAktif = false;  // apakah efek kemiringan aktif
let shearX = 0;          // besar shear (tan sudut kemiringan)

// ---------- Parameter ----------
const KECEPATAN = 4;                 // piksel per frame
const KECEPATAN_ROTASI = 0.04;       // radian per frame
const LAJU_SKALA = 1.02;             // pengali skala per frame
const SKALA_MIN = 0.3;
const SKALA_MAX = 3;
const SHEAR_NILAI = 0.5;             // nilai shear saat aktif (x' = x + 0.5 * y)

function setup() {
  const kanvas = createCanvas(800, 600);
  kanvas.parent(document.querySelector('main'));
  resetTransformasi();
}

function resetTransformasi() {
  posX = width / 2;
  posY = height / 2;
  sudut = 0;
  skala = 1;
  cermin = 1;
  shearAktif = false;
  shearX = 0;
}

function draw() {
  background(18, 28, 56);
  gambarGrid();
  perbaruiInput();

  // Shear dihaluskan agar perubahan terlihat mulus
  const targetShear = shearAktif ? SHEAR_NILAI : 0;
  shearX = lerp(shearX, targetShear, 0.15);

  // ----- Pipeline transformasi (urutan dari luar ke dalam) -----
  push();
  translate(posX, posY);                 // 1. Translasi
  rotate(sudut);                         // 2. Rotasi
  scale(skala * cermin, skala);          // 3. Skala + Refleksi (sumbu X dibalik jika cermin = -1)
  applyMatrix(1, 0, shearX, 1, 0, 0);    // 4. Shearing horizontal: x' = x + shearX * y
  gambarPesawat();
  pop();

  gambarInfo();
}

// ---------- Input keyboard ----------
// Tombol yang sedang ditekan dicatat lewat event browser (memakai e.key),
// sehingga bekerja sama di Chrome, Firefox, dan Edge.
const tombolDitekan = new Set();

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  tombolDitekan.add(k);
  if (!e.repeat) {                 // aksi sekali tekan (toggle)
    if (k === 'x') cermin *= -1;                // X : refleksi horizontal
    if (k === 'h') shearAktif = !shearAktif;    // H : shearing
    if (k === ' ') resetTransformasi();         // SPASI : reset
  }
  if (k === ' ') e.preventDefault();            // cegah halaman ter-scroll
});
window.addEventListener('keyup', (e) => tombolDitekan.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => tombolDitekan.clear());

function ditekan(...daftar) {
  return daftar.some((k) => tombolDitekan.has(k));
}

// Input yang ditahan (gerak, rotasi, skala) dibaca tiap frame agar mulus
function perbaruiInput() {
  // Translasi: W A S D
  if (ditekan('w')) posY -= KECEPATAN;
  if (ditekan('s')) posY += KECEPATAN;
  if (ditekan('a')) posX -= KECEPATAN;
  if (ditekan('d')) posX += KECEPATAN;
  posX = constrain(posX, 0, width);
  posY = constrain(posY, 0, height);

  // Rotasi: R
  if (ditekan('r')) sudut += KECEPATAN_ROTASI;

  // Skala: + (atau =) untuk memperbesar, - (atau _) untuk memperkecil
  if (ditekan('+', '=')) skala *= LAJU_SKALA;
  if (ditekan('-', '_')) skala /= LAJU_SKALA;
  skala = constrain(skala, SKALA_MIN, SKALA_MAX);
}

// ---------- Objek pesawat (titik pusat di (0, 0), menghadap ke kanan) ----------
function gambarPesawat() {
  stroke(20);
  strokeWeight(2);

  // Sayap atas & bawah (segitiga)
  fill(200, 60, 60);
  triangle(-10, -20, 30, -20, -30, -85);   // sayap atas
  triangle(-10, 20, 30, 20, -30, 85);      // sayap bawah

  // Sirip ekor atas & bawah (segitiga kecil)
  fill(230, 90, 70);
  triangle(-85, -20, -60, -20, -95, -50);
  triangle(-85, 20, -60, 20, -95, 50);

  // Badan pesawat (persegi panjang)
  fill(235, 238, 245);
  rectMode(CENTER);
  rect(-10, 0, 160, 40, 6);

  // Hidung pesawat (segitiga)
  fill(90, 140, 220);
  triangle(70, -20, 70, 20, 110, 0);

  // Jendela kokpit (persegi panjang kecil)
  fill(120, 190, 255);
  rect(48, 0, 16, 14, 3);

  // Jendela penumpang
  rect(20, 0, 12, 10, 2);
  rect(-2, 0, 12, 10, 2);
  rect(-24, 0, 12, 10, 2);

  // Titik pusat (pivot) transformasi
  noStroke();
  fill(255, 220, 0);
  circle(0, 0, 6);
}

// ---------- Tampilan bantu ----------
function gambarGrid() {
  stroke(255, 255, 255, 18);
  strokeWeight(1);
  for (let x = 0; x <= width; x += 40) line(x, 0, x, height);
  for (let y = 0; y <= height; y += 40) line(0, y, width, y);
}

function gambarInfo() {
  noStroke();
  fill(0, 0, 0, 140);
  rect(10, 10, 300, 160, 8);

  fill(255);
  textSize(13);
  textAlign(LEFT, TOP);
  textFont('monospace');
  const derajat = ((degrees(sudut) % 360) + 360) % 360;
  const baris = [
    'W/A/S/D : gerak    R : putar',
    '+ / -   : skala    X : cermin',
    'H       : miring   SPASI : reset',
    '',
    'Posisi : (' + round(posX) + ', ' + round(posY) + ')',
    'Rotasi : ' + nf(derajat, 1, 0) + ' derajat',
    'Skala  : ' + nf(skala, 1, 2) + 'x',
    'Cermin : ' + (cermin === -1 ? 'ya' : 'tidak'),
    'Miring : ' + (shearAktif ? 'ya' : 'tidak'),
  ];
  for (let i = 0; i < baris.length; i++) {
    text(baris[i], 22, 20 + i * 16);
  }
}
