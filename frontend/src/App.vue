<script setup>
import { ref, onMounted } from 'vue'

const message = ref('Connecting to backend...')

onMounted(async () => {
  try {
    const response = await fetch('/api/hello')
    const data = await response.json()
    message.value = data.message
  } catch (error) {
    message.value = 'Backend connection failed!'
    console.error(error)
  }
})
</script>

<template>
  <main>
    <h1>Vue.js + Node.js + Docker</h1>
    <p>{{ message }}</p>
  </main>
</template>

<style>
body {
  font-family: Arial, sans-serif;
  text-align: center;
  padding-top: 100px;
}
</style>