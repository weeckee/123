<template>
  <div class="subnet-calculator">
    <h2 class="calculator-title">🌐 Калькулятор подсетей</h2>

    <div class="calculator-form">
      <div class="form-group">
        <label class="form-label" for="ip-address">IP-адрес</label>
        <input
          id="ip-address"
          v-model="ipAddress"
          type="text"
          placeholder="192.168.1.150"
          class="form-input"
          :class="{ 'input-error': !isIpValid(ipAddress) && ipAddress !== '' }"
          @keyup.enter="calculate"
        />
        <div v-if="!isIpValid(ipAddress) && ipAddress !== ''" class="error-message">
          ❌ Неверный формат IP
        </div>
      </div>

      <div class="form-group">
        <label class="form-label" for="netmask">Маска подсети</label>
        <select
          id="netmask"
          v-model="selectedMask"
          class="form-select"
        >
          <option v-for="mask in MASK_OPTIONS" :key="mask.value" :value="mask.value">
            {{ mask.label }} &nbsp; <small>({{ getCIDR(mask.value) }})</small>
          </option>
        </select>
      </div>

      <button
        class="calculate-button"
        :disabled="!isFormValid"
        @click="calculate"
      >
        🔍 Рассчитать
      </button>
    </div>

    <transition name="slide-fade">
      <div v-if="showResults" class="results-section">
        <h3 class="results-title"> Результаты:</h3>

        <div class="result-item">
          <span class="result-label"> IP адрес:</span>
          <span class="result-value">{{ ipAddress }}</span>
        </div>

        <div class="result-item">
          <span class="result-label"> Маска:</span>
          <span class="result-value">{{ selectedMaskLabel }} <small>({{ getCIDR(selectedMask) }})</small></span>
        </div>

        <div class="result-item">
          <span class="result-label"> Адрес сети:</span>
          <span class="result-value network-address">{{ networkAddress }}</span>
        </div>

        <div class="result-item">
          <span class="result-label"> Количество адресов:</span>
          <span class="result-value addresses-count">{{ addressesCount }}</span>
        </div>

        <div class="result-item">
          <span class="result-label"> Broadcast:</span>
          <span class="result-value">{{ broadcastAddress }}</span>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { MASK_OPTIONS } from '../constants/masks'
import { isIpValid, getNetworkAddress, getAddressesCount, getBroadcastAddress } from '../utils/ipCalculator'

const ipAddress = ref('192.168.1.150')
const selectedMask = ref('255.255.255.0')
const showResults = ref(false)


const isFormValid = computed(() => {
  return isIpValid(ipAddress.value)
})


const selectedMaskLabel = computed(() => {
  const mask = MASK_OPTIONS.find(m => m.value === selectedMask.value)
  return mask ? mask.label : selectedMask.value
})


const networkAddress = computed(() => {
  return getNetworkAddress(ipAddress.value, selectedMask.value)
})


const addressesCount = computed(() => {
  return getAddressesCount(selectedMask.value)
})


const broadcastAddress = computed(() => {
  return getBroadcastAddress(ipAddress.value, selectedMask.value)
})


function getCIDR(mask: string): string {
  const octets = mask.split('.').map(Number)
  let bits = 0
  for (const octet of octets) {
    bits += (octet >>> 0).toString(2).replace(/0/g, '').length
  }
  return `/${bits}`
}

function calculate() {
  if (isFormValid.value) {
    showResults.value = true
  }
}
</script>

<style scoped>
.subnet-calculator {
  max-width: 520px;
  margin: 28px auto;
  padding: 33px;
  background: #cca9a9;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  font-family: 'base', sans-serif;
}

.calculator-title {
  margin-bottom: 24px;
  text-align: center;
  color: var(--color-primary);
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.5px;
}

.calculator-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-bottom: 28px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-weight: 600;
  color: var(--color-black);
  font-size: 15px;
}

.form-input,
.form-select {
  padding: 14px 16px;
  border: 2px solid var(--color-gray);
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s ease;
  background-color: rgb(177, 137, 137);
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(0, 108, 187, 0.15);
}

.form-input.input-error {
  border-color: var(--color-error);
}

.error-message {
  color: var(--color-error);
  font-size: 14px;
  margin-top: 4px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.calculate-button {
  padding: 14px 24px;
  background: linear-gradient(135deg, var(--color-primary), #5e6b75);
  color: rgb(143, 110, 110);
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.calculate-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 108, 187, 0.3);
}

.calculate-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.results-section {
  padding: 24px;
  background: #60676d;
  border-radius: 12px;
  border-left: 4px solid var(--color-success);
  animation: fadeIn 0.4s ease-in-out;
}

.results-title {
  margin-bottom: 20px;
  color: var(--color-primary);
  font-size: 20px;
  font-weight: 700;
}

.result-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--color-gray);
  transition: background 0.2s;
}

.result-item:last-child {
  border-bottom: none;
}

.result-item:hover {
  background: #352525;
  border-radius: 8px;
}

.result-label {
  font-weight: 600;
  color: var(--color-black);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
}

.result-value {
  color: var(--color-primary);
  font-family: monospace;
  font-size: 15px;
  font-weight: 600;
}

.network-address {
  color: var(--color-success);
  font-weight: 700;
}

.addresses-count {
  color: var(--color-error);
  font-weight: 700;
}


.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Адаптивность */
@media (max-width: 500px) {
  .subnet-calculator {
    margin: 16px;
    padding: 20px;
  }
  .calculator-title {
    font-size: 24px;
  }
  .form-input,
  .form-select {
    padding: 12px;
  }
  .calculate-button {
    padding: 12px 20px;
    font-size: 15px;
  }
}
</style>