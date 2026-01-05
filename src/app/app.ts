import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  HostListener
} from '@angular/core';
import { CommonModule } from '@angular/common';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  sparkle?: boolean;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="scene">

      <!-- Decorative overlay -->
      <div class="atmosphere">
        <div class="stars"></div>
        <div class="glow-orb"></div>
        <div class="wave-light"></div>
      </div>

      <!-- Sand + particles -->
      <canvas #sandCanvas class="layer sand"></canvas>
      <canvas #particleCanvas class="layer particles"></canvas>

      <!-- Name ghost text -->
      <div class="ghost-name">{{ currentText }}</div>

      <!-- Entry -->
      <div class="entry" *ngIf="!started" (click)="start()">
        <div class="glass">
          <h1>{{ partnerName }}</h1>
          <p>Tap to begin</p>
        </div>
      </div>

      <!-- Controls -->
      <div class="controls" *ngIf="started">
        <button (click)="toggle()">✨ {{ playing ? 'Pause' : 'Play' }}</button>
      </div>

    </div>
  `,
  styles: [`
    :host { display:block; }

    .scene {
      position: relative;
      width: 100vw;
      height: 100vh;
      background: radial-gradient(circle at center, #000040, #000); /* Dark Navy transition */
      overflow: hidden;
      font-family: "Comic Sans MS", cursive;
    }

    .layer {
      position: absolute;
      inset: 0;
    }

    .sand {
      z-index: 2;
      filter: drop-shadow(0 0 25px #87CEFA);
    }

    .particles {
      z-index: 3;
      pointer-events: none;
    }

    /* Atmosphere */
    .atmosphere {
      position: absolute;
      inset: 0;
      z-index: 1;
      pointer-events: none;
    }

    .stars {
      position: absolute;
      inset: 0;
      background: url('https://www.transparenttextures.com/patterns/stardust.png');
      opacity: .4;
    }

    .glow-orb {
      position: absolute;
      width: 600px;
      height: 600px;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: radial-gradient(circle, rgba(65, 105, 225, .15), transparent 70%);
      animation: pulse 8s ease-in-out infinite;
    }

    @keyframes pulse {
      0%,100% { transform: translate(-50%,-50%) scale(1); opacity:.5; }
      50% { transform: translate(-50%,-50%) scale(1.25); opacity:.9; }
    }

    .wave-light {
      position: absolute;
      bottom: -30%;
      width: 140%;
      height: 50%;
      background: linear-gradient(to top, rgba(0, 0, 128, .35), transparent);
      filter: blur(80px);
      animation: wave 14s ease-in-out infinite alternate;
    }

    @keyframes wave {
      from { transform: translateY(0) rotate(1deg); }
      to { transform: translateY(-90px) rotate(-1deg); }
    }

    /* Entry */
    .entry {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(10px);
      z-index: 10;
      cursor: pointer;
    }

    .glass {
      width: 320px;
      height: 320px;
      border-radius: 50%;
      background: rgba(255,255,255,.05);
      border: 1px solid rgba(135, 206, 250, .4);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 50px rgba(65, 105, 225, .3);
      animation: float 6s ease-in-out infinite;
    }

    @keyframes float {
      0%,100% { transform: translateY(0); }
      50% { transform: translateY(-18px); }
    }

    .glass h1 {
      color: #fff;
      font-size: 4.5rem;
      letter-spacing: .5rem;
      text-shadow: 0 0 5px #87CEFA;
      margin: 0;
    }

    .glass p {
      color: rgba(135, 206, 250, .7);
      letter-spacing: .3rem;
      font-size: .75rem;
      margin-top: 10px;
    }

    /* Name ghost */
    .ghost-name {
      position: absolute;
      top: 10%;
      left: 50%;
      transform: translateX(-50%);
      font-size: 3rem;
      letter-spacing: 1.2rem;
      color: rgba(135, 206, 250, .18);
      z-index: 4;
      pointer-events: none;
    }

    /* Controls */
    .controls {
      position: absolute;
      bottom: 30px;
      right: 30px;
      z-index: 20;
      opacity: .4;
      transition: opacity .4s;
    }

    .controls:hover { opacity: 1; }

    button {
      padding: 12px 26px;
      border-radius: 40px;
      background: rgba(0, 0, 128, .6);
      border: 1px solid rgba(65, 105, 225, .4);
      color: #87CEFA;
      cursor: pointer;
      box-shadow: 0 0 2px rgba(65, 105, 225, .3);
    }
  `]
})
export class AppComponent implements AfterViewInit {

  @ViewChild('sandCanvas') sandRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('particleCanvas') particleRef!: ElementRef<HTMLCanvasElement>;

  partnerName = 'OYIN';

  private sandCtx!: CanvasRenderingContext2D;
  private particleCtx!: CanvasRenderingContext2D;

  private particles: Particle[] = [];
  private music = new Audio('/love_song.mp3');

  started = false;
  playing = false;
  currentText = 'OYIN';

  ngAfterViewInit() {
    this.setupCanvas();
    this.animate();
  }

  @HostListener('window:resize')
  resize() {
    this.setupCanvas();
  }

  private setupCanvas() {
    const w = innerWidth;
    const h = innerHeight;

    const s = this.sandRef.nativeElement;
    s.width = w;
    s.height = h;
    this.sandCtx = s.getContext('2d')!;
    this.sandCtx.lineJoin = 'round';
    this.sandCtx.lineCap = 'round';
    this.sandCtx.lineWidth = w < 768 ? 6 : 14;
    this.sandCtx.strokeStyle = '#87CEFA';
    this.sandCtx.shadowBlur = 40;
    this.sandCtx.shadowColor = '#87CEFA';

    const p = this.particleRef.nativeElement;
    p.width = w;
    p.height = h;
    this.particleCtx = p.getContext('2d')!;
  }

  start() {
    this.started = true;
    this.toggle();
  }

  toggle() {
    this.playing ? this.stop() : this.play();
  }

  play() {
    this.playing = true;
    this.music.loop = true;
    this.music.volume = .5;
    this.music.play().catch(()=>{});
    this.sequence();
  }

  stop() {
    this.playing = false;
    this.music.pause();
    this.music.currentTime = 0;
  }

  private async sequence() {
    while (this.playing) {
      this.currentText = this.partnerName;
      await this.write(this.partnerName);
      await this.delay(2500);
      await this.waveWash();
      await this.delay(1000);
      
      if (!this.playing) break;
      
      this.currentText = "I LOVE YOU";
      await this.write("I LOVE YOU");
      await this.delay(3000);
      await this.waveWash();
      await this.delay(1000);
    }
  }

  private async write(text: string) {
    const ctx = this.sandCtx;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    
    // Dynamic sizing for longer strings
    const isMobile = innerWidth < 768;
    const baseSize = isMobile ? 80 : 180;
    const size = text.length > 5 ? baseSize * 0.7 : baseSize;
    
    ctx.font = `bold ${size}px "Comic Sans MS"`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const charGap = size * 0.75;
    let x = (innerWidth / 2) - ((text.length - 1) * charGap / 2);
    const y = innerHeight / 2;

    for (const char of text) {
      if (!this.playing) break;
      
      if (char !== ' ') {
        for (let i = 0; i < 3; i++) {
          ctx.strokeText(
            char,
            x + (Math.random() - .5) * 3,
            y + (Math.random() - .5) * 3
          );
        }
        this.spawnParticles(x, y);
      }
 
      x += charGap;
      await this.delay(isMobile ? 200 : 350);
    }
  }

  private async waveWash() {
    const ctx = this.sandCtx;
    ctx.globalCompositeOperation = 'destination-out';

    // Elegant wave transition from bottom to top
    const steps = 60;
    for (let i = 0; i < steps; i++) {
        const y = innerHeight - (innerHeight * (i / steps));
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        // Slight organic curve to the wave
        for (let x = 0; x <= innerWidth; x += 50) {
            const curve = Math.sin((x / 100) + i) * 15;
            ctx.lineTo(x, y + curve);
        }
        ctx.lineTo(innerWidth, innerHeight);
        ctx.lineTo(0, innerHeight);
        ctx.fill();
        await this.delay(20);
    }

    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = 'source-over';
  }

  private spawnParticles(x: number, y: number) {
    for (let i = 0; i < 120; i++) {
      const rand = Math.random();
      const userColors = ['#0000CD', '#87CEFA', '#6495ED', '#4169E1', '#f0f9ff'];
      const color = userColors[Math.floor(Math.random() * userColors.length)];

      this.particles.push({
        x, y,
        vx: (Math.random() - .5) * 10,
        vy: (Math.random() - .5) * 10,
        size: Math.random() * 4 + 1,
        alpha: 1,
        decay: .015 + Math.random() * .02,
        color: color,
        sparkle: true
      });
    }
  }

  private animate = () => {
    requestAnimationFrame(this.animate);
    this.particleCtx.clearRect(0,0,innerWidth,innerHeight);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        this.particles.splice(i,1);
        continue;
      }

      this.particleCtx.globalAlpha =
        p.sparkle ? Math.abs(Math.sin(Date.now()/150))*p.alpha : p.alpha;

      this.particleCtx.fillStyle = p.color;
      this.particleCtx.shadowBlur = 15;
      this.particleCtx.shadowColor = p.color;
      this.particleCtx.beginPath();
      this.particleCtx.arc(p.x,p.y,p.size,0,Math.PI*2);
      this.particleCtx.fill();
    }

    if (this.particles.length > 2000) {
      this.particles.splice(0,400);
    }
  }

  private delay(ms: number) {
    return new Promise(r => setTimeout(r, ms));
  }
}
 