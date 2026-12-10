<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, PropType } from 'vue'
import * as echarts from 'echarts/core'
import { LineChart, BarChart, CandlestickChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, DataZoomComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

echarts.use([LineChart, BarChart, CandlestickChart, GridComponent, TooltipComponent, LegendComponent, DataZoomComponent, CanvasRenderer])

const props = defineProps({
  type: { type: String as PropType<'line' | 'bar' | 'candle'>, default: 'line' },
  data: { type: Array as PropType<Record<string, any>[]>, default: () => [] },
  xKey: { type: String, default: 'date' },
  yKeys: { type: Array as PropType<string[]>, default: () => ['close'] },
  options: { type: Object, default: () => ({}) },
  height: { type: [String, Number], default: 300 },
})

const chartRef = ref<HTMLDivElement>()
let chartInstance: echarts.ECharts | null = null

const defaultOptions = {
  backgroundColor: 'transparent',
  grid: { top: 20, right: 30, bottom: 40, left: 50 },
  tooltip: {
    trigger: 'axis',
    axisPointer: { type: 'cross', lineStyle: { color: '#00e5ff40' } },
    backgroundColor: '#0c101ffa',
    borderColor: '#00e5ff52',
    borderWidth: 1,
    textStyle: { color: '#edf2ff', fontFamily: 'JetBrains Mono' },
    padding: [10, 14],
  },
  xAxis: {
    type: 'category',
    axisLine: { lineStyle: { color: '#7e98e029' } },
    axisTick: { show: false },
    axisLabel: { color: '#9aa7c7', fontSize: 11, fontFamily: 'JetBrains Mono' },
    boundaryGap: false,
  },
  yAxis: {
    type: 'value',
    axisLine: { lineStyle: { color: '#7e98e029' } },
    axisTick: { show: false },
    splitLine: { lineStyle: { color: '#7e98e014' } },
    axisLabel: { color: '#9aa7c7', fontSize: 11, fontFamily: 'JetBrains Mono' },
  },
  dataZoom: [
    { type: 'inside', start: 0, end: 100 },
    { type: 'slider', show: false, start: 0, end: 100, height: 8, bottom: 0, handleIcon: 'M10.7,11.9H9.3c-0.4,0-0.7-0.3-0.7-0.7s0.3-0.7,0.7-0.7h1.4c0.4,0,0.7,0.3,0.7,0.7S11.1,11.9,10.7,11.9z', handleSize: '80%', handleStyle: { color: '#00e5ff', borderColor: '#00e5ff' }, fillerColor: '#00e5ff24', borderColor: '#00e5ff52' },
  ],
}

function initChart() {
  if (!chartRef.value || chartInstance) return
  chartInstance = echarts.init(chartRef.value)
  updateChart()
  window.addEventListener('resize', resizeHandler)
}

function updateChart() {
  if (!chartInstance) return

  const dates = props.data.map(d => d[props.xKey])
  const series = props.yKeys.map((key, i) => {
    const isCandle = props.type === 'candle' && i === 0
    return {
      name: key,
      type: isCandle ? 'candlestick' : props.type,
      data: isCandle
        ? props.data.map(d => [d.open, d.close, d.low, d.high])
        : props.data.map(d => d[key]),
      smooth: props.type === 'line' && !isCandle,
      showSymbol: false,
      lineStyle: { width: 1.5 },
      itemStyle: {
        color: i === 0 ? '#00e5ff' : i === 1 ? '#ff2e93' : '#ffb830',
        borderColor: i === 0 ? '#00e5ff' : i === 1 ? '#ff2e93' : '#ffb830',
      },
    }
  })

  const option = {
    ...defaultOptions,
    ...props.options,
    xAxis: { ...defaultOptions.xAxis, data: dates },
    series,
  }

  chartInstance.setOption(option, true)
}

function resizeHandler() {
  chartInstance?.resize()
}

watch(() => [props.data, props.yKeys, props.options], updateChart, { deep: true })

onMounted(() => {
  nextTick(initChart)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeHandler)
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<template>
  <div ref="chartRef" class="w-full" :style="{ height: typeof height === 'number' ? height + 'px' : height }" />
</template>