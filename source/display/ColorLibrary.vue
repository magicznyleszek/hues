<template>
  <details @toggle="onToggle">
    <summary>Color library</summary>
    <template v-if="open">
      <div class="filters">
        <input
          v-model="search"
          type="search"
          aria-label="Search colors by name"
          placeholder="Search by name"
        >
        <select
          v-model="source"
          aria-label="Color collection"
        >
          <option value="dictionary">
            Dictionary
          </option>
          <option value="css">
            CSS named colors
          </option>
        </select>
        <select
          v-model="hue"
          aria-label="Filter by hue"
        >
          <option value="">
            All hues
          </option>
          <option
            v-for="name in hues"
            :key="name"
          >
            {{ name }}
          </option>
          <option>Gray</option>
        </select>
      </div>

      <div class="pages">
        <span role="status">
          <template v-if="results.length">
            {{ start + 1 }}–{{ start + page.length }} of {{ results.length }}
          </template>
          <template v-else>No matching colors</template>
        </span>
        <button
          :disabled="start === 0"
          @click="start -= pageSize"
        >
          Previous
        </button>
        <button
          :disabled="start + pageSize >= results.length"
          @click="start += pageSize"
        >
          Next
        </button>
      </div>

      <ul>
        <li
          v-for="entry in page"
          :key="entry.name"
        >
          <button
            class="apply"
            :aria-pressed="validator.isSameColor(store.color, entry.color)"
            @click="apply(entry.color)"
          >
            <span :style="{ backgroundColor: formatter.formatColor(entry.color) }" />
            {{ entry.name }}
          </button>
          <button
            :aria-label="'Copy ' + entry.name"
            :title="formatter.formatColor(entry.color)"
            @click="clipboardier.copyToClipboard(formatter.formatColor(entry.color))"
          >
            Copy
          </button>
        </li>
      </ul>
    </template>
  </details>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import formatter from '../colors/formatter'
import validator from '../colors/validator'
import { filterColors, getLibrary, hues } from '../dictionary/library'
import clipboardier from '../misc/clipboardier'
import { useHuesStore } from '../store/huesStore'

const store = useHuesStore()
const open = ref(false)
const source = ref<'dictionary' | 'css'>('dictionary')
const search = ref('')
const hue = ref('')
const start = ref(0)
const pageSize = 36
const colors = computed(() => getLibrary(source.value))
const results = computed(() => filterColors(colors.value, search.value, hue.value))
const page = computed(() => results.value.slice(start.value, start.value + pageSize))

watch([source, search, hue], () => {
  start.value = 0
})

function onToggle(event: Event) {
  open.value = (event.currentTarget as HTMLDetailsElement).open
}

function apply(color: ColorValue) {
  // The space inputs edit the active color in place.
  store.setColor({ color: [...color] as ColorValue })
}
</script>

<style lang="css" scoped>
details {
  margin-top: var(--s-leading);
}

summary {
  cursor: pointer;
  font-weight: bold;
}

.filters,
.pages,
li,
.apply {
  display: flex;
  align-items: center;
  gap: var(--s-leading-half);
}

.filters,
.pages {
  flex-wrap: wrap;
  margin: var(--s-leading-half) 0;
}

input,
select {
  padding: 0.25rem;
  border: var(--s-global-stroke) solid var(--c-dove-gray);
}

input {
  flex: 1 1 12rem;
  min-width: 0;
}

.pages span {
  margin-right: auto;
}

ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
  gap: var(--s-leading-half) var(--s-leading);
}

li {
  justify-content: space-between;
}

.apply {
  flex: 1;
  color: inherit;
  text-align: left;
  overflow-wrap: anywhere;
}

.apply span {
  flex: none;
  width: calc(2 * var(--s-leading));
  height: calc(2 * var(--s-leading));
  box-shadow: inset 0 0 0 var(--s-global-stroke) var(--c-celeste);
}

.apply[aria-pressed='true'] span,
.apply:hover span,
:focus-visible {
  outline: 2px solid var(--c-shark);
  outline-offset: 2px;
}
</style>
