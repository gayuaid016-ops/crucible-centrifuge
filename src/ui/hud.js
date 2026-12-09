import { ORE_TYPES } from '../config.js';
import { ScoringSystem } from '../systems/scoring.js';

/**
 * Synchronizes game telemetry, ore progress, timer, rotation indicator, and toast alerts with the DOM HUD.
 */
export class HudController {
  constructor(handlers = {}) {
    this.handlers = handlers;
    this.toastTimer = 0;

    this.el = {
      bar: document.getElementById('hud-bar'),
      levelLabel: document.getElementById('hud-level-label'),
      score: document.getElementById('hud-score'),
      combo: document.getElementById('hud-combo'),
      timer: document.getElementById('hud-timer'),
      timerStatus: document.getElementById('hud-timer-status'),
      oreProgress: document.getElementById('hud-ore-progress'),
      rotationDir: document.getElementById('hud-rotation-dir'),
      rotationRpm: document.getElementById('hud-rotation-rpm'),
      activeDrum: document.getElementById('hud-active-drum'),
      integrityFill: document.getElementById('hud-integrity-fill'),
      integrityText: document.getElementById('hud-integrity-text'),
      toast: document.getElementById('hud-toast'),
      btnMute: document.getElementById('btn-mute'),
      btnPause: document.getElementById('btn-pause'),
      btnRestart: document.getElementById('btn-restart'),
      btnMenu: document.getElementById('btn-hud-menu')
    };

    this.el.btnMute?.addEventListener('click', () => this.handlers.onToggleMute?.());
    this.el.btnPause?.addEventListener('click', () => this.handlers.onTogglePause?.());
    this.el.btnRestart?.addEventListener('click', () => this.handlers.onRestart?.());
    this.el.btnMenu?.addEventListener('click', () => this.handlers.onMenu?.());
  }

  setVisible(visible) {
    if (!this.el.bar) return;
    this.el.bar.classList.toggle('hidden', !visible);
  }

  setMuteLabel(muted) {
    if (this.el.btnMute) {
      this.el.btnMute.textContent = muted ? 'SFX: OFF' : 'SFX: ON';
    }
  }

  showToast(message, duration = 1.6) {
    if (!this.el.toast) return;
    this.el.toast.textContent = message;
    this.el.toast.classList.remove('hidden');
    this.toastTimer = duration;
  }

  updateToast(dt) {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0 && this.el.toast) {
        this.el.toast.classList.add('hidden');
      }
    }
  }

  update({ levelConfig, scoring, oreSpawner, activeCentrifuge, isPaused }) {
    if (!levelConfig || !scoring) return;

    if (this.el.levelLabel) {
      this.el.levelLabel.textContent = levelConfig.subtitle;
    }

    if (this.el.score) {
      this.el.score.textContent = String(scoring.score).padStart(4, '0');
    }

    if (this.el.combo) {
      this.el.combo.textContent = `x${scoring.combo.toFixed(2).replace(/\.00$/, '.0')}`;
    }

    if (this.el.timer) {
      this.el.timer.textContent = ScoringSystem.formatTime(scoring.timeRemaining);
      this.el.timer.style.color = scoring.timeRemaining <= 15 ? '#ff5238' : '';
    }

    if (this.el.timerStatus) {
      this.el.timerStatus.textContent = isPaused
        ? 'PAUSED'
        : scoring.timeRemaining <= 15
          ? 'CRITICAL'
          : 'NOMINAL';
    }

    if (this.el.oreProgress && oreSpawner) {
      const entries = Object.entries(oreSpawner.targets);
      this.el.oreProgress.innerHTML = entries
        .map(([type, target]) => {
          const current = Math.min(target, oreSpawner.collected[type] ?? 0);
          const spec = ORE_TYPES[type] || ORE_TYPES.iron;
          const doneClass = current >= target ? 'style="border-color:#52e07a;color:#9cf5b2"' : '';
          return `<span class="ore-pill" ${doneClass}><span class="ore-dot" style="background:${spec.color}"></span>${spec.shortLabel} ${current}/${target}</span>`;
        })
        .join('');
    }

    if (activeCentrifuge) {
      const rpm = activeCentrifuge.getRPM();
      const omega = activeCentrifuge.angularVelocity;
      if (this.el.rotationDir) {
        this.el.rotationDir.textContent = Math.abs(omega) < 0.15 ? '●' : omega > 0 ? '↻' : '↺';
      }
      if (this.el.rotationRpm) {
        this.el.rotationRpm.textContent = `${rpm} RPM`;
      }
      if (this.el.activeDrum) {
        this.el.activeDrum.textContent = activeCentrifuge.label;
      }
    }

    if (this.el.integrityFill) {
      this.el.integrityFill.style.width = `${scoring.integrity}%`;
    }
    if (this.el.integrityText) {
      this.el.integrityText.textContent = `${scoring.integrity}%`;
    }
    if (this.el.btnPause) {
      this.el.btnPause.textContent = isPaused ? 'RESUME' : 'PAUSE';
    }
  }
}
