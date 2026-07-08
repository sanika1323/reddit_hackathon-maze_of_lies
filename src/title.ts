import Phaser from 'phaser';

/**
 * Phaser 2D title/intro (CANVAS renderer so it never contends with the Three.js
 * WebGL world). Shows the case card, then hands off to the Three archive.
 */
class TitleScene extends Phaser.Scene {
  constructor() { super('title'); }
  create() {
    const { width: w, height: h } = this.scale;
    this.cameras.main.setBackgroundColor('#0a0806');
    const g = this.add.graphics();
    g.fillStyle(0x140f0a, 1).fillRect(0, 0, w, h);
    // warm vignette-ish glow
    g.fillStyle(0x3a2a12, 0.5).fillCircle(w / 2, h * 0.42, Math.min(w, h) * 0.5);
    this.add.text(w / 2, h * 0.3, 'THE LIGHTHOUSE PROTOCOL', {
      fontFamily: 'Georgia, serif', fontSize: '40px', color: '#f0e6cf',
    }).setOrigin(0.5).setLetterSpacing(4);
    this.add.text(w / 2, h * 0.4, 'RECORD 1 — THE NAMES', {
      fontFamily: 'Georgia, serif', fontSize: '20px', color: '#e6c15a',
    }).setOrigin(0.5).setLetterSpacing(6);
    this.add.text(w / 2, h * 0.5, 'Hidden behind a maze of locked doors, a secret list\nnames the influential people inside the network.', {
      fontFamily: 'sans-serif', fontSize: '15px', color: '#c3ccd6', align: 'center', lineSpacing: 6,
    }).setOrigin(0.5);
    const btn = this.add.text(w / 2, h * 0.66, '▶  ENTER THE ARCHIVE', {
      fontFamily: 'sans-serif', fontSize: '18px', color: '#dfe', backgroundColor: '#12241a',
      padding: { x: 20, y: 12 },
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.tweens.add({ targets: btn, alpha: { from: 1, to: 0.6 }, duration: 900, yoyo: true, repeat: -1 });
    this.add.text(w / 2, h * 0.78, 'Arrow keys / WASD move   ·   mouse look   ·   E examine', {
      fontFamily: 'sans-serif', fontSize: '13px', color: '#8a97a6',
    }).setOrigin(0.5);
    btn.on('pointerdown', () => {
      const t = document.getElementById('title');
      if (t) t.style.display = 'none';
      // hand off to the Three.js world (exposed by main.ts)
      const begin = (window as unknown as { __begin?: () => void }).__begin;
      if (!begin) {
        console.error('[title] __begin is not defined yet — surface.ts may not have loaded/run before this click.');
        return;
      }
      begin();
    });
  }
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'title',
  width: window.innerWidth,
  height: window.innerHeight,
  transparent: false,
  scene: [TitleScene],
  scale: { mode: Phaser.Scale.RESIZE },
});