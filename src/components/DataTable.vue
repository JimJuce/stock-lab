<script setup lang="ts">
import { ref } from 'vue'
import type { PropType } from 'vue'

interface Column {
  key: string
  label: string
  width?: string
  align?: 'left' | 'right' | 'center'
  sortable?: boolean
  render?: (row: any, val: any) => any
  class?: string
}

const props = defineProps({
  columns: { type: Array as PropType<Column[]>, required: true },
  data: { type: Array as PropType<any[]>, required: true },
  rowKey: { type: String, required: true },
  striped: { type: Boolean, default: true },
  hover: { type: Boolean, default: true },
  sortable: { type: Boolean, default: true },
  highlightRow: { type: Function as PropType<(row: any) => string | undefined>, default: () => () => undefined },
  emptyText: { type: String, default: '暂无数据' },
})

const emit = defineEmits<{
  sort: [key: string, order: 'asc' | 'desc']
  rowClick: [row: any]
}>()

const sortState = ref<{ key: string; order: 'asc' | 'desc' } | null>(null)

const handleSort = (col: Column) => {
  if (!col.sortable) return
  const current = sortState.value
  let order: 'asc' | 'desc' = 'asc'
  if (current?.key === col.key) {
    order = current.order === 'asc' ? 'desc' : 'asc'
  }
  sortState.value = { key: col.key, order }
  emit('sort', col.key, order)
}

const getCellClass = (col: Column, row: any) => {
  const classes = ['data-table-cell']
  if (col.align) classes.push(`align-${col.align}`)
  if (col.class) classes.push(col.class)
  const highlight = props.highlightRow?.(row)
  if (highlight) classes.push(highlight)
  return classes.join(' ')
}

const formatValue = (val: any, col: Column) => {
  if (col.render) return col.render(null, val)
  if (typeof val === 'number' && col.key.includes('Pct')) return `${val >= 0 ? '+' : ''}${val.toFixed(2)}%`
  if (typeof val === 'number' && col.key.includes('change')) return `${val >= 0 ? '+' : ''}${val.toFixed(2)}`
  return val
}
</script>

<template>
  <div class="table-scroll overflow-x-auto scrollbar-thin">
    <table class="data-table w-full border-collapse text-[13px]" v-if="data.length">
      <thead class="sticky top-0 z-5">
        <tr>
          <th
            v-for="col in columns"
            :key="col.key"
            :style="{ width: col.width, textAlign: col.align || 'right' }"
            :class="['data-table-th', { sortable: col.sortable && props.sortable }]"
            @click="col.sortable && props.sortable && handleSort(col)"
          >
            <div class="flex items-center justify-end gap-1 px-2.5 py-2.5" :class="{ 'justify-start': col.align === 'left', 'justify-center': col.align === 'center' }">
              {{ col.label }}
              <span v-if="col.sortable && props.sortable" class="text-[10px]">
                <i v-if="sortState?.key === col.key" :class="sortState.order === 'asc' ? 'i-carbon-arrow-up' : 'i-carbon-arrow-down'" class="text-cyan" />
                <i v-else class="i-carbon-sort text-muted" />
              </span>
            </div>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in data"
          :key="row[rowKey]"
          :class="['data-table-row', props.highlightRow?.(row), { 'hover-row': hover }]"
          @click="$emit('rowClick', row)"
        >
          <td
            v-for="col in columns"
            :key="col.key"
            :class="getCellClass(col, row)"
            :style="{ textAlign: col.align || 'right', width: col.width }"
          >
            <div class="px-2.5 py-1.5" :class="{ 'text-left': col.align === 'left', 'text-center': col.align === 'center' }">
              <span v-if="col.render" v-html="col.render(row, row[col.key])" />
              <span v-else class="mono">{{ formatValue(row[col.key], col) }}</span>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-else class="empty text-center py-12 text-muted">{{ emptyText }}</div>
  </div>
</template>

<style scoped>
.data-table-th {
  @apply bg-[#10162b] text-text-dim font-medium border-b border-border-strong whitespace-nowrap select-none;
}
.data-table-th.sortable {
  cursor: pointer;
  transition: color 0.13s;
}
.data-table-th.sortable:hover {
  color: #00e5ff;
}
.data-table-cell {
  @apply border-b border-[#7e98e017] whitespace-nowrap;
}
.data-table-row {
  @apply transition-colors duration-110;
}
.hover-row:hover {
  background: #00e5ff0f;
}
.active-row {
  background: #00e5ff1a !important;
}
.active-row td:first-child {
  box-shadow: inset 3px 0 0 #00e5ff;
}
.strict-row {
  background: linear-gradient(90deg, #ff2e931c, #00e5ff0a);
}
.strict-row td:first-child {
  box-shadow: inset 3px 0 0 #ff2e93;
}
.strict-row:hover {
  background: linear-gradient(90deg, #ff2e932b, #00e5ff12);
}
.align-left { text-align: left; }
.align-center { text-align: center; }
.align-right { text-align: right; }
</style>