<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const form = ref({
  activity: '',
  category: 'Fitness & Health',
  description: '',
  duration: 30,
  mood: 'Great 😄',
})

const advice = ref('')
const history = ref([])
const loading = ref(false)
const currentTab = ref('log')

const getHistory = async () => {
  try {
    const res = await axios.get('http://localhost:3000/api/history')
    history.value = res.data
  } catch (e) {
    console.error('Sync Error')
  }
}

const submit = async () => {
  if (!form.value.activity) return
  loading.value = true
  try {
    const res = await axios.post('http://localhost:3000/api/habits', form.value)
    advice.value = res.data.advice
    form.value.activity = ''
    getHistory()
  } catch (e) {
    alert('Server Error')
  } finally {
    loading.value = false
  }
}

const deleteHabit = async (id) => {
  if (!confirm('Delete this activity permanently?')) return
  try {
    await axios.delete(`http://localhost:3000/api/habits/${id}`)
    getHistory()
  } catch (e) {
    alert('Delete failed')
  }
}

onMounted(getHistory)
</script>

<template>
  <div class="glass-wrapper">
    <div class="orb orb-1"></div>
    <div class="orb orb-2"></div>

    <div class="main-shell">
      <header class="glass-header">
        <div class="brand">
          <div class="logo-orb">🛡️</div>
          <div class="titles">
            <h1>CORE <span class="accent">DISCIPLINE</span></h1>
            <p>AI-Powered Progress Tracker</p>
          </div>
        </div>
        <div class="status-pill">● System Active</div>
      </header>

      <nav class="glass-tabs">
        <button :class="{ active: currentTab === 'log' }" @click="currentTab = 'log'">
          LOG ACTIVITY
        </button>
        <button :class="{ active: currentTab === 'history' }" @click="currentTab = 'history'">
          HISTORY
        </button>
      </nav>

      <main class="viewport">
        <section v-if="currentTab === 'log'" class="fade-up">
          <div class="glass-card form-box">
            <div class="section-tag">Activity Classification</div>
            <div class="input-grid">
              <div class="input-container">
                <label>ACTIVITY NAME</label>
                <input v-model="form.activity" placeholder="e.g., Coding Practice" />
              </div>
              <div class="input-container">
                <label>CATEGORY</label>
                <select v-model="form.category">
                  <option>Fitness & Health</option>
                  <option>Academic / Learning</option>
                  <option>Work & Productivity</option>
                  <option>Personal Growth</option>
                </select>
              </div>
            </div>

            <div class="input-container mt-20">
              <label>SITUATIONAL DESCRIPTION</label>
              <textarea v-model="form.description" placeholder="How did it go?"></textarea>
            </div>

            <div class="input-grid mt-20">
              <div class="input-container">
                <label>DURATION (MINS)</label>
                <input type="number" v-model="form.duration" />
              </div>
              <div class="input-container">
                <label>POST-LOG MOOD</label>
                <select v-model="form.mood">
                  <option>Great 😄</option>
                  <option>Productive 🚀</option>
                  <option>Focused 🎯</option>
                  <option>Tired 😴</option>
                </select>
              </div>
            </div>

            <button @click="submit" class="prime-btn" :disabled="loading">
              {{ loading ? 'SYNCING...' : 'EXECUTE LOG' }}
            </button>
          </div>

          <Transition name="blur">
            <div v-if="advice" class="advice-card glass-card">
              <div class="ai-label">AI ADVISOR FEEDBACK</div>
              <p>{{ advice }}</p>
            </div>
          </Transition>
        </section>

        <section v-if="currentTab === 'history'" class="history-container fade-up">
          <div v-if="history.length === 0" class="empty">No records found.</div>
          <div v-for="h in history" :key="h.id" class="history-item glass-card">
            <div class="h-header">
              <span class="h-activity">{{ h.activity }}</span>
              <div class="h-actions">
                <span class="h-pill">{{ h.category }}</span>
                <button @click="deleteHabit(h.id)" class="del-btn">🗑️</button>
              </div>
            </div>
            <p class="h-advice">{{ h.advice }}</p>
            <div class="h-footer">{{ new Date(h.created_at).toLocaleString() }}</div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
.glass-wrapper {
  min-height: 100vh;
  background: #020617;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  position: relative;
  overflow: hidden;
  font-family: 'Inter', sans-serif;
  color: white;
}
.orb {
  position: absolute;
  filter: blur(100px);
  border-radius: 50%;
  opacity: 0.4;
  z-index: 0;
}
.orb-1 {
  width: 400px;
  height: 400px;
  background: #4f46e5;
  top: -10%;
  left: -5%;
}
.orb-2 {
  width: 450px;
  height: 450px;
  background: #9333ea;
  bottom: -10%;
  right: -5%;
}

.main-shell {
  width: 100%;
  max-width: 800px;
  z-index: 10;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.glass-card {
  background: rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
}

.glass-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.brand {
  display: flex;
  align-items: center;
  gap: 15px;
}
.logo-orb {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
}
h1 {
  font-size: 1.3rem;
  margin: 0;
  font-weight: 800;
  letter-spacing: 1px;
}
.accent {
  color: #818cf8;
}
.status-pill {
  font-size: 0.7rem;
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
  padding: 5px 12px;
  border-radius: 20px;
  border: 1px solid rgba(16, 185, 129, 0.2);
}

.glass-tabs {
  display: flex;
  gap: 25px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.glass-tabs button {
  background: none;
  border: none;
  padding: 12px 5px;
  color: #64748b;
  font-weight: 700;
  cursor: pointer;
  border-bottom: 2px solid transparent;
}
.glass-tabs button.active {
  color: white;
  border-bottom-color: #818cf8;
}

.form-box {
  padding: 35px;
}
.section-tag {
  font-size: 0.65rem;
  font-weight: 800;
  color: #818cf8;
  letter-spacing: 2px;
  text-transform: uppercase;
  margin-bottom: 15px;
  border-left: 3px solid #818cf8;
  padding-left: 10px;
}
.input-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.input-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
label {
  font-size: 0.75rem;
  color: #475569;
  font-weight: 600;
}

input,
select,
textarea {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 12px;
  color: white;
  font-size: 0.9rem;
}
select option {
  background: #0f172a;
  color: white;
}
textarea {
  height: 90px;
  resize: none;
}

.prime-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  border: none;
  border-radius: 14px;
  color: white;
  font-weight: 800;
  cursor: pointer;
  margin-top: 15px;
}
.prime-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.3);
}

.advice-card {
  margin-top: 25px;
  padding: 25px;
  border-left: 5px solid #818cf8;
}
.ai-label {
  font-size: 0.65rem;
  font-weight: 900;
  color: #818cf8;
  margin-bottom: 10px;
}

.history-item {
  padding: 25px;
  margin-bottom: 20px;
}
.h-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.h-activity {
  font-weight: 700;
  font-size: 1.1rem;
}
.h-actions {
  display: flex;
  align-items: center;
  gap: 15px;
}
.h-pill {
  font-size: 0.7rem;
  color: #818cf8;
  background: rgba(129, 140, 248, 0.1);
  padding: 4px 10px;
  border-radius: 6px;
}
.del-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.1rem;
  opacity: 0.6;
  transition: 0.3s;
}
.del-btn:hover {
  opacity: 1;
  transform: scale(1.2);
}
.h-advice {
  font-size: 0.85rem;
  color: #94a3b8;
  line-height: 1.6;
}
.h-footer {
  margin-top: 15px;
  font-size: 0.65rem;
  color: #475569;
}

.mt-20 {
  margin-top: 20px;
}
.fade-up {
  animation: fadeUp 0.5s ease;
}
@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
