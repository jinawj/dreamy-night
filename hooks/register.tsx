import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

const { theme, problems } = makeColors({
  label: 'Dreamy night',
  only: 'dark',
  roles: { accent: '#a78bfa', danger: '#f0707f', success: '#6fcf97', warning: '#e5b567', pro: '#d58bf0' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#120d24',
        'surface-1': '#1a1432',
        'surface-2': '#221a40',
        'surface-3': '#2a2150',
        'text-primary': '#f1ebff',
        'text-secondary': '#cfc3ee',
        'text-muted': '#aa9dd0',
      },
    },
  },
})

// Deterministic pseudo-random stars so the sky is the same every time.
function stars(): string {
  let seed = 7
  const rnd = (): number => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  let out = ''
  for (let i = 0; i < 60; i++) {
    const x = (rnd() * 1600).toFixed(0)
    const y = (rnd() * 900).toFixed(0)
    const r = (0.8 + rnd() * 1.8).toFixed(1)
    const d = (3 + rnd() * 5).toFixed(1)
    const delay = (rnd() * 6).toFixed(1)
    out += `<circle class="s" cx="${x}" cy="${y}" r="${r}" style="animation-duration:${d}s;animation-delay:-${delay}s"/>`
  }
  return out
}

const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#0b0820"/>
<stop offset="0.55" stop-color="#2a1458"/>
<stop offset="1" stop-color="#5a2a86"/>
</linearGradient>
<radialGradient id="glowA" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#b57bff" stop-opacity="0.55"/>
<stop offset="1" stop-color="#b57bff" stop-opacity="0"/>
</radialGradient>
<radialGradient id="glowB" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#ff8fd8" stop-opacity="0.4"/>
<stop offset="1" stop-color="#ff8fd8" stop-opacity="0"/>
</radialGradient>
<radialGradient id="moon" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#fff6ff" stop-opacity="0.9"/>
<stop offset="1" stop-color="#d9c2ff" stop-opacity="0"/>
</radialGradient>
</defs>
<style>
.s { fill: #f4ecff; opacity: 0.55; animation: tw 5s ease-in-out infinite; }
.a { animation: drift 40s ease-in-out infinite alternate; }
.b { animation: drift 55s ease-in-out infinite alternate-reverse; }
@keyframes tw { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.95; } }
@keyframes drift { from { transform: translate(-40px, 0); } to { transform: translate(40px, 20px); } }
</style>
<rect width="1600" height="900" fill="url(#sky)"/>
<ellipse class="a" cx="450" cy="620" rx="620" ry="260" fill="url(#glowA)"/>
<ellipse class="b" cx="1200" cy="300" rx="560" ry="240" fill="url(#glowB)"/>
<circle cx="1500" cy="110" r="60" fill="url(#moon)" opacity="0.5"/>
<path d="M1502 85 A32 32 0 1 0 1502 145 A25 25 0 1 1 1502 85 Z" fill="#fbf3ff" opacity="0.9"/>
${stars()}
</svg>`

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'dreamy-night', glass: { blur: 10, tint: '#120d24', opacity: 0.35 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      const set = await $.theme.set(LOOK)

      if (!set.isDrawn) {
        $.ui.status(set.reason)
      }
    } catch (error) {
      $.ui.log(String(error))
      await $.theme.set({ colors: theme })
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="별이 반짝이는 보랏빛 밤하늘" isInteractive />
  })
}
