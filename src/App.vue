<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue'
import { finishes, lamps, specification, downloadSpec } from './collection'
import type { createStudio } from './studio'

const collection = ref<HTMLElement>()
const materials = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const dialog = ref<HTMLDialogElement>()
const panel = ref<'index' | 'detail'>('index')
const selected = ref(0)
const finish = ref(0)
const dim = ref(84)
const ready = ref(false)
const failed = ref(false)
const still = ref(false)
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const lamp = computed(() => lamps[selected.value])
const state = computed(() => ({
  index: selected.value,
  finish: finish.value,
  dim: dim.value,
  still: still.value,
}))
let studio: ReturnType<typeof createStudio> | undefined
// The visible lamp can lag behind repeated presses during a native smooth scroll.
let destination: number | undefined

function stepHeight() {
  return (collection.value!.offsetHeight - canvas.value!.offsetHeight) / 2.3
}
function scroll() {
  const step = stepHeight()
  const offset = -collection.value!.getBoundingClientRect().top
  selected.value = Math.min(lamps.length - 1, Math.max(0, Math.round(offset / step)))
  if (destination !== undefined && Math.abs(offset - step * destination) < 1) destination = undefined
}
function scrollbarPress(event: PointerEvent) {
  if (event.clientX >= document.documentElement.clientWidth) interrupt()
}
function interrupt() {
  if (destination === undefined) return
  destination = undefined
  window.scrollTo({ top: window.scrollY, behavior: 'instant' })
  scroll()
}
function scrollKey(event: KeyboardEvent) {
  if (event.target instanceof HTMLInputElement || event.defaultPrevented) return
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) interrupt()
}
function advance(direction: number, continueToMaterials = false) {
  const next = (destination ?? selected.value) + direction
  if (continueToMaterials && next === lamps.length) {
    destination = undefined
    materials.value?.focus({ preventScroll: true })
    materials.value?.scrollIntoView()
    return
  }
  go(next)
}
function go(index: number) {
  const fromOutside = !collection.value?.contains(document.activeElement)
  dialog.value?.close()
  if (fromOutside) collection.value?.focus({ preventScroll: true })
  destination = (index + lamps.length) % lamps.length
  window.scrollTo({
    top: stepHeight() * destination,
    behavior: still.value ? 'instant' : 'smooth',
  })
  scroll()
}
function open(kind: 'index' | 'detail') {
  panel.value = kind
  dialog.value?.showModal()
}
function point(event: PointerEvent) {
  if (!still.value)
    studio?.point((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1)
}
function motionChange() {
  still.value = motion.matches
}
function lost() {
  failed.value = true
  ready.value = false
  studio?.dispose()
  studio = undefined
}
watch(state, (value) => studio?.change(value))
onMounted(async () => {
  motionChange()
  scroll()
  motion.addEventListener('change', motionChange)
  window.addEventListener('scroll', scroll, { passive: true })
  window.addEventListener('pointerdown', scrollbarPress)
  window.addEventListener('wheel', interrupt, { passive: true })
  window.addEventListener('touchmove', interrupt, { passive: true })
  window.addEventListener('keydown', scrollKey)
  window.addEventListener('resize', scroll)
  try {
    const { createStudio } = await import('./studio')
    if (!canvas.value) return
    studio = createStudio(canvas.value, state.value)
    requestAnimationFrame(() => {
      ready.value = !failed.value
    })
  } catch {
    lost()
  }
})
onUnmounted(() => {
  studio?.dispose()
  motion.removeEventListener('change', motionChange)
  window.removeEventListener('scroll', scroll)
  window.removeEventListener('pointerdown', scrollbarPress)
  window.removeEventListener('wheel', interrupt)
  window.removeEventListener('touchmove', interrupt)
  window.removeEventListener('keydown', scrollKey)
  window.removeEventListener('resize', scroll)
})
</script>

<template>
  <svg class="icons" aria-hidden="true">
    <defs>
      <symbol id="word" viewBox="0 0 119 38">
        <path
          stroke="none"
          fill="currentColor"
          fill-rule="evenodd"
          d="M0 0h7.6v37H0zM11 11h7.6v15c0 6.8 9.2 6.7 9.2-.8V11h7.6v26h-7.2v-3.2C22 41 11 38.5 11 27zM39 11h7.3v3c3.4-4.4 11.3-5.6 15.1.7 5.7-7.3 18-5.6 18 6V37h-7.6V21.9c0-7.3-8.8-7.3-8.8.4V37h-7.5V22c0-7.6-8.9-7.2-8.9.3V37H39zM83 19c.8-11.6 23.3-12.6 23.3.9V37H99v-3.2C92 42 80 37 81.9 28.1c1.8-8.7 16.9-5.5 16.9-9.4 0-4.1-8-4.5-8.5.3zM99 25c-2.4 1.6-9.3.5-9.3 4.6 0 4.6 9.3 3.6 9.3-2.5zM113 0a5.5 5.5 0 1 0 0 11 5.5 5.5 0 1 0 0-11"
        />
      </symbol>
      <symbol id="arrow" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7" /></symbol>
      <symbol id="sun" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3" />
      </symbol>
    </defs>
  </svg>
  <main>
    <section id="collection" ref="collection" tabindex="-1" aria-label="Lighting collection">
      <div
        class="stage"
        @pointermove="point"
        @pointerdown="point"
        @pointerleave="studio?.point(0, 0)"
        @pointercancel="studio?.point(0, 0)"
      >
        <picture v-if="!ready">
          <source
            media="(max-width: 700px) and (orientation: portrait), (max-aspect-ratio: 4/5)"
            :srcset="'./portrait-' + lamp.name + finish + '.webp'"
          />
          <img
            class="fallback"
            :src="'./' + lamp.name + finish + '.webp'"
            :style="{ filter: 'brightness(' + (0.72 + dim / 300) + ')' }"
            alt=""
          />
        </picture>
        <canvas
          ref="canvas"
          :class="{ ready }"
          @webglcontextlost="lost"
          role="img"
          :aria-label="lamp.name + ' in ' + finishes[finish]"
        ></canvas>
        <header>
          <a class="logo" href="#collection" aria-label="Luma home"
            ><svg aria-hidden="true"><use href="#word" /></svg
          ></a>
          <nav>
            <a href="#collection">Collection</a><a href="#materials">Materials</a
            ><a href="#studio">Studio</a>
          </nav>
          <button class="menu" @click="open('index')">Index <span></span></button>
        </header>
        <div class="copy">
          <div aria-live="polite" aria-atomic="true">
            <div :key="selected" class="lamp-text">
              <div class="label">
                <span>Nº 0{{ selected + 1 }}</span
                ><i></i>{{ lamp.type }}
              </div>
              <h1>{{ lamp.name }}</h1>
              <p>{{ lamp.text }}</p>
            </div>
          </div>
          <button class="line" @click="open('detail')">
            View details <svg class="up"><use href="#arrow" /></svg>
          </button>
        </div>
        <div class="paging">
          <button class="round" aria-label="Previous light" @click="advance(-1)">
            <svg class="reverse"><use href="#arrow" /></svg>
          </button>
          <button class="round" aria-label="Next light" @click="advance(1)">
            <svg><use href="#arrow" /></svg>
          </button>
          <div class="count">
            0{{ selected + 1 }}
            <span><i :style="{ transform: 'translateX(' + selected * 100 + '%)' }"></i></span> 03
          </div>
        </div>
        <button class="hint" @click="advance(1, true)">
          <svg><use href="#arrow" /></svg> Scroll
        </button>
        <div class="controls">
          <div class="swatches" role="group" aria-label="Timber finish">
            <button
              v-for="(name, i) in finishes"
              :key="name"
              :aria-pressed="finish === i"
              :aria-label="name"
              :title="name"
              @click="finish = i"
            >
              <span :class="'wood w' + i"></span>
            </button>
          </div>
          <label
            ><svg><use href="#sun" /></svg
            ><input
              type="range"
              min="0"
              max="100"
              v-model.number="dim"
              aria-label="Brightness"
              :style="{ '--dim': dim + '%' }"
            /><output>{{ dim }}%</output></label
          >
        </div>
      </div>
    </section>
    <section id="materials" ref="materials" class="chapter" tabindex="-1" aria-label="Materials">
      <div class="material-image">
        <img
          loading="lazy"
          :src="'./Forma' + finish + '.webp'"
          alt="Detail of the fluted timber base and brass collar"
        />
      </div>
      <div>
        <div class="label">Materials <i></i> 01 – 03</div>
        <h2>In the grain</h2>
        <p>
          Light grazes the ridges of turned wood, revealing the grain between each cut. Choose a finish
          to see how it changes the whole collection.
        </p>
        <button
          v-for="(name, i) in finishes"
          :key="name"
          class="finish"
          :aria-pressed="finish === i"
          @click="finish = i"
        >
          <span :class="'wood w' + i"></span>{{ name }}<span v-if="finish === i">✓</span>
        </button>
        <button class="line" @click="go(selected)">
          See {{ lamp.name }} in {{ finishes[finish].toLowerCase() }}
          <svg class="up"><use href="#arrow" /></svg>
        </button>
      </div>
    </section>
    <section id="studio" class="chapter">
      <div class="label">Luma studio <i></i> Design notes</div>
      <h2>Three lights for<br />the hours after dusk.</h2>
      <p>
        The collection began with a simple question. How little light does a room need to feel inviting?
        A pool on a table, a glow above dinner, a small light to carry down the hall.
      </p>
      <button class="line" @click="open('index')">
        Explore all lights <svg class="up"><use href="#arrow" /></svg>
      </button>
    </section>
  </main>
  <footer>
    <a class="logo" href="#collection" aria-label="Luma home"
      ><svg aria-hidden="true"><use href="#word" /></svg></a
    ><span>Portfolio concept · Products are fictional</span><a href="#collection">Back to top ↑</a>
  </footer>
  <dialog
    ref="dialog"
    :aria-label="panel === 'index' ? 'Collection index' : lamp.name + ' details'"
    @click.self="dialog?.close()"
  >
    <div class="inner">
      <div class="bar">
        <span class="label">{{ panel === 'index' ? 'Collection index' : lamp.type }}</span>
        <button class="round" aria-label="Close" @click="dialog?.close()">
          <svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19" /></svg>
        </button>
      </div>
      <template v-if="panel === 'index'">
        <button v-for="(item, i) in lamps" :key="item.name" class="item" @click="go(i)">
          <img :src="'./' + item.name + finish + '.webp'" alt="" />
          <span
            ><small>0{{ i + 1 }} / {{ item.type }}</small
            >{{ item.name }}</span
          ><svg class="up"><use href="#arrow" /></svg>
        </button>
        <div class="links">
          <a href="#materials" @click="dialog?.close()">Materials</a
          ><a href="#studio" @click="dialog?.close()">Studio</a>
        </div>
      </template>
      <template v-else>
        <h2>{{ lamp.name }}</h2>
        <p>{{ lamp.story }}</p>
        <dl>
          <div v-for="(value, key) in specification(selected, finish)" :key="key">
            <dt>{{ key }}</dt>
            <dd>{{ value }}</dd>
          </div>
        </dl>
        <button class="line" @click="downloadSpec(selected, finish)">
          Download spec (.txt) <svg class="down"><use href="#arrow" /></svg>
        </button>
        <small>Concept design · Illustrative specifications only</small>
      </template>
    </div>
  </dialog>
</template>
