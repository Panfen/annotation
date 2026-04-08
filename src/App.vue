
<template>
  <div class="container">
    <div class="curve-wrap">
      <img :src="img" alt="">
      <div id="svg"></div>
    </div>

    <div class="toolbar">
      <a @click="handleMode('rect')">矩形</a>
      <a @click="handleMode('circle')">圆形</a>
      <a @click="handleMode('arrow')">箭头</a>
      <a @click="handleMode('path')">画笔</a>
      <a @click="handleUndo">撤销</a>
      <a @click="handleRedo">重做</a>
      <a @click="handleExport">导出</a>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { SVG } from '@svgdotjs/svg.js'
import { AnnotationStore } from './store/AnnotationStore.js'
import { AnnotationRenderer } from './canvas/AnnotationRenderer.js'
import { AnnotationCanvas } from './canvas/AnnotationCanvas.js'
import img from './assets/BRON.png'
import { onMounted } from 'vue'

const store = ref()
const mode = 'rect' // rect | circle | arrow | path

const handleMode = (mode) => {
  store.value.mode = mode
}

// 撤销
const handleUndo = () => {
  store.value.undo()
}

// 重做
const handleRedo = () => {
  store.value.redo()
}

// 导出
const handleExport = () => {
  console.log(JSON.stringify(store.value.export(), null, 2))
}

onMounted(() => {
  const draw = SVG().addTo('#svg').size('100%', '100%')

  store.value = new AnnotationStore({
    width: 1920,
    height: 1080
  })

  new AnnotationRenderer(draw, store.value, mode)
  new AnnotationCanvas(draw, store.value, mode)
})
</script>

<style scoped>
.container {
  padding: 16px;
  .curve-wrap {
    width: 900px;
    height: 600px;
    position: relative;
    border: 1px solid black;
    img {
      width: 100%;
      height: 100%;
    }
    #svg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
    }
  }
  .toolbar {
    a {
      margin-right: 8px;
    }
  }
}
</style>
