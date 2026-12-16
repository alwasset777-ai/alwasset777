// 📞 v322: الميكرو ← PCM 16-bit 16kHz (قطعة كل ~40ms) للمكالمة المباشرة مع منير (Gemini Live)
// كيتصغّر من سرعة الجهاز (48kHz غالباً) بمعدل بسيط، وكيتصيفط للتطبيق (app.js) اللي كيصيفطو لـGoogle.
class W777Mic extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ratio = sampleRate / 16000; this.pos = 0; this.acc = 0; this.cnt = 0;
    this.out = new Int16Array(640); this.n = 0;
  }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      this.acc += ch[i]; this.cnt++; this.pos += 1;
      if (this.pos >= this.ratio) {
        this.pos -= this.ratio;
        const v = Math.max(-1, Math.min(1, this.acc / this.cnt)); this.acc = 0; this.cnt = 0;
        this.out[this.n++] = v < 0 ? v * 0x8000 : v * 0x7fff;
        if (this.n === this.out.length) { this.port.postMessage(this.out.buffer, [this.out.buffer]); this.out = new Int16Array(640); this.n = 0; }
      }
    }
    return true;
  }
}
registerProcessor('w777-mic', W777Mic);
