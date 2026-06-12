// ── Variáveis Globais ────────────────────────────────────
const pressureValue  = document.getElementById('pressureValue');
const pressureBar    = document.getElementById('pressureBar');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorAlert     = document.getElementById('errorAlert');
const errorMessage   = document.getElementById('errorMessage');
const statusBadge    = document.getElementById('statusBadge');
const badgeLabel     = statusBadge.querySelector('.badge-label');
const syncBtn        = document.getElementById('syncBtn');
const lastRead       = document.getElementById('lastRead');

const PRESSURE_FACTOR = 12.5; // fator de escala do campo `id`
const CRITICAL_BAR    = 350;  // BAR a partir do qual é crítico
const MAX_BAR         = 500;

// ── Helpers ───────────────────────────────────────────────
function setStatus(mode, label) {
  statusBadge.className = 'header-badge ' + mode;
  badgeLabel.textContent = label;
}

function setDisplayMode(mode) {
  pressureValue.classList.remove('online', 'critical', 'loading');
  if (mode) pressureValue.classList.add(mode);
}

// ── Função Assíncrona Principal ───────────────────────────
async function monitorarPressao() {

  // FASE 1 – Preparação
  syncBtn.disabled = true;
  loadingSpinner.classList.remove('d-none');
  errorAlert.classList.add('d-none');
  setDisplayMode('loading');
  setStatus('loading', 'SINCRONIZANDO');

  try {
    // FASE 2 – Requisição
    const resposta = await fetch('https://jsonplaceholder.typicode.com/todos/1');

    // FASE 3 – Validação
    if (!resposta.ok) {
      throw new Error(`Servidor respondeu com status ${resposta.status}`);
    }

    // FASE 4 – Processamento
    const dados = await resposta.json();
    const pressao = parseFloat((dados.id * PRESSURE_FACTOR).toFixed(1));

    // FASE 5 – Atualiza interface
    pressureValue.textContent = pressao.toFixed(1);

    const isCritical = pressao >= CRITICAL_BAR;
    const pct = Math.min((pressao / MAX_BAR) * 100, 100);

    setDisplayMode(isCritical ? 'critical' : 'online');
    pressureBar.style.width = pct + '%';
    pressureBar.className   = 'progress-bar' + (isCritical ? ' critical' : '');
    pressureBar.closest('[role="progressbar"]').setAttribute('aria-valuenow', pressao);

    setStatus('online', isCritical ? 'CRÍTICO' : 'ONLINE');
    lastRead.textContent = new Date().toLocaleTimeString('pt-BR');

  } catch (erro) {
    // FASE 6 – Tratamento de erro
    pressureValue.textContent = '---';
    setDisplayMode('');
    pressureBar.style.width = '0%';
    pressureBar.className = 'progress-bar';
    setStatus('error', 'OFFLINE');

    errorMessage.textContent = erro.message || 'Não foi possível comunicar com o servidor.';
    errorAlert.classList.remove('d-none');

  } finally {
    // FASE 7 – Finalização
    loadingSpinner.classList.add('d-none');
    syncBtn.disabled = false;
  }
}
