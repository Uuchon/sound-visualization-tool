// hue_visualization.js

// 対数テーブル
const logTable = {
  20: 0, 50: 47.75, 100: 83.88, 150: 105.01, 200: 120, 250: 131.63, 300: 141.13,
  350: 149.16, 400: 156.12, 450: 162.26, 500: 167.75, 550: 172.72, 600: 177.25,
  650: 181.43, 700: 185.29, 750: 188.88, 800: 192.25, 850: 195.41, 900: 198.39,
  950: 201.20, 1000: 203.88, 1050: 206.42, 1100: 208.84, 1150: 211.16, 1200: 213.38,
  1250: 215.51, 1300: 217.55, 1350: 219.52, 1400: 221.41, 1450: 223.24, 1500: 225.01,
  1550: 226.72, 1600: 228.37, 1650: 229.97, 1700: 231.53, 1750: 233.04, 1800: 234.51,
  1850: 235.94, 1900: 237.33, 1950: 238.68, 2000: 240, 2050: 241.29, 2100: 242.54,
  2150: 243.77, 2200: 244.97, 2250: 246.14, 2300: 247.28, 2350: 248.40, 2400: 249.50,
  2450: 250.58, 2500: 251.63, 2550: 252.66, 2600: 253.67, 2650: 254.67, 2700: 255.64,
  2750: 256.60, 2800: 257.54, 2850: 258.46, 2900: 259.36, 2950: 260.26, 3000: 261.13,
  3050: 261.99, 3100: 262.84, 3150: 263.67, 3200: 264.49, 3250: 265.30, 3300: 266.10,
  3350: 266.88, 3400: 267.65, 3450: 268.41, 3500: 269.16, 3550: 269.90, 3600: 270.63,
  3650: 271.35, 3700: 272.06, 3750: 272.76, 3800: 273.45, 3850: 274.13, 3900: 274.80,
  3950: 275.47, 4000: 276.12, 4050: 276.77, 4100: 277.41, 4150: 278.04, 4200: 278.67,
  4250: 279.28, 4300: 279.89, 4350: 280.50, 4400: 281.09, 4450: 281.68, 4500: 282.26,
  4550: 282.84, 4600: 283.41, 4650: 283.97, 4700: 284.53, 4750: 285.08, 4800: 285.63,
  4850: 286.17, 4900: 286.70, 4950: 287.23, 5000: 287.75, 20000: 360
};

let analyser = null;
let dataArray = null;
let isRunning = false;
let currentFrequency = 0;
let currentHue = 0;
let currentAmplitude = 0;

// HTML要素保持用
let startBtn, stopBtn;
let freqVal, hueVal, ampVal, colorBox, statusDiv;

function setup() {
  // CanvasをHTMLの特定の場所に入れる
  let canvas = createCanvas(500, 500);
  canvas.parent('p5-container');
  
  colorMode(HSB, 360, 100, 100);

  // HTMLの要素をセレクト
  startBtn = select('#startBtn');
  stopBtn = select('#stopBtn');
  freqVal = select('#frequency');
  hueVal = select('#hue');
  ampVal = select('#amplitude');
  colorBox = select('#colorBox');
  statusDiv = select('#status');

  // イベント登録
  startBtn.mousePressed(startMicrophone);
  stopBtn.mousePressed(stopMicrophone);
}

function draw() {
  background(30);
  
  if (isRunning && analyser && dataArray) {
    analyser.getByteFrequencyData(dataArray);
    const result = getMaxFrequencyAndAmplitude();
    currentFrequency = result.frequency;
    currentAmplitude = result.amplitude;
    currentHue = frequencyToHue(result.frequency);
    updateUI();
  }

  drawHueCircle();
  drawPointer();
}

function frequencyToHue(frequency) {
  frequency = max(20, min(20000, frequency));
  const frequencies = Object.keys(logTable).map(Number).sort((a, b) => a - b);
  let hue = 0;
  for (let i = 0; i < frequencies.length - 1; i++) {
    const f1 = frequencies[i];
    const f2 = frequencies[i + 1];
    if (frequency >= f1 && frequency <= f2) {
      const ratio = (frequency - f1) / (f2 - f1);
      hue = logTable[f1] + (logTable[f2] - logTable[f1]) * ratio;
      break;
    }
  }
  return hue;
}

function getMaxFrequencyAndAmplitude() {
  let maxValue = 0;
  let maxIndex = 0;
  // 低周波のノイズを避けるためインデックス10から探索
  for (let i = 10; i < min(1000, dataArray.length); i++) {
    if (dataArray[i] > maxValue) {
      maxValue = dataArray[i];
      maxIndex = i;
    }
  }
  const nyquist = analyser.context.sampleRate / 2;
  const frequency = (maxIndex * nyquist) / dataArray.length;
  const amplitude = maxValue / 255;
  return { frequency, amplitude };
}

function updateUI() {
  freqVal.html(currentFrequency.toFixed(1));
  hueVal.html(currentHue.toFixed(1));
  ampVal.html((currentAmplitude * 100).toFixed(1));
  colorBox.style('background-color', `hsl(${currentHue}, 100%, 50%)`);
}

function drawHueCircle() {
  push();
  translate(width / 2, height / 2);
  const radius = 180;
  for (let i = 0; i < 360; i += 2) {
    const angle1 = radians(i - 90);
    const angle2 = radians(i + 2 - 90);
    fill(i, 100, 100);
    noStroke();
    beginShape();
    vertex(0, 0);
    vertex(cos(angle1) * radius, sin(angle1) * radius);
    vertex(cos(angle2) * radius, sin(angle2) * radius);
    endShape(CLOSE);
  }
  fill(currentHue, 100, 100);
  stroke(255);
  strokeWeight(2);
  circle(0, 0, 70);
  pop();
}

function drawPointer() {
  push();
  translate(width / 2, height / 2);
  const radius = 180;
  const angle = radians(currentHue - 90);
  stroke(255);
  strokeWeight(max(1, currentAmplitude * 10));
  line(0, 0, cos(angle) * radius, sin(angle) * radius);
  fill(255);
  circle(cos(angle) * (radius + 15), sin(angle) * (radius + 15), 10);
  pop();
}

async function startMicrophone() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // ブラウザ対策: ユーザーアクション直後にresume
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    const source = audioContext.createMediaStreamSource(stream);
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    dataArray = new Uint8Array(analyser.frequencyBinCount);

    isRunning = true;
    startBtn.attribute('disabled', '');
    stopBtn.removeAttribute('disabled');
    statusDiv.html('🎤 入力中');
    statusDiv.class('status recording');
    
  } catch (error) {
    console.error('Error:', error);
    alert('マイクが有効になっていないか、ブラウザで許可されていません。');
  }
}

function stopMicrophone() {
  isRunning = false;
  if (analyser) analyser.context.close();
  
  startBtn.removeAttribute('disabled');
  stopBtn.attribute('disabled', '');
  statusDiv.html('⏸️ 停止中');
  statusDiv.class('status stopped');
  
  currentFrequency = 0;
  currentHue = 0;
  currentAmplitude = 0;
  updateUI();
}