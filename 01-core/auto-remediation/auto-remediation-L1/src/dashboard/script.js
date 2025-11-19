/**
 * Auto-Remediation Dashboard JavaScript
 */

// API base URL
const API_BASE = '';

// State
let autoRefreshInterval = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Dashboard initializing...');

    // Load initial data
    loadHealthStatus();
    loadStatistics();

    // Setup event listeners
    setupEventListeners();

    // Start auto-refresh
    startAutoRefresh();

    console.log('✅ Dashboard ready');
});

// Event Listeners
function setupEventListeners() {
    document.getElementById('trigger-remediation').addEventListener('click', triggerRemediation);
    document.getElementById('refresh-stats').addEventListener('click', refreshData);
}

// Load health status
async function loadHealthStatus() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();

        if (data.status === 'healthy') {
            updateHealthUI(data);
            addLogEntry('System health check: Healthy', 'success');
        }
    } catch (error) {
        console.error('Failed to load health status:', error);
        updateHealthUIError();
        addLogEntry('System health check failed', 'error');
    }
}

// Update health UI
function updateHealthUI(data) {
    const indicator = document.getElementById('health-indicator');
    const status = document.getElementById('health-status');
    const component = document.getElementById('health-component');
    const tier = document.getElementById('health-tier');

    indicator.textContent = '●';
    indicator.className = 'status-indicator healthy';
    status.textContent = 'Healthy';
    component.textContent = data.component || 'auto-remediation';
    tier.textContent = data.tier || 'L1';

    // Update configuration
    if (data.config) {
        document.getElementById('automation-level').textContent = data.config.automationLevel || 'B';
        document.getElementById('auto-merge').textContent = data.config.autoMergeEnabled ? 'Enabled' : 'Disabled';
        document.getElementById('confidence-threshold').textContent =
            ((data.config.confidenceThreshold || 0.85) * 100).toFixed(0) + '%';
        document.getElementById('dry-run').textContent = data.config.dryRun ? 'Yes' : 'No';
    }
}

// Update health UI on error
function updateHealthUIError() {
    const indicator = document.getElementById('health-indicator');
    const status = document.getElementById('health-status');

    indicator.textContent = '●';
    indicator.className = 'status-indicator unhealthy';
    status.textContent = 'Unavailable';
}

// Load statistics
async function loadStatistics() {
    try {
        const response = await fetch(`${API_BASE}/api/remediation/status`);
        const data = await response.json();

        updateStatisticsUI(data);
        addLogEntry('Statistics loaded successfully', 'success');
    } catch (error) {
        console.error('Failed to load statistics:', error);
        addLogEntry('Failed to load statistics', 'error');
    }
}

// Update statistics UI
function updateStatisticsUI(data) {
    // Update cards
    document.getElementById('total-remediations').textContent = data.totalRemediations || 0;
    document.getElementById('success-rate').textContent =
        ((data.successRate || 0) * 100).toFixed(1) + '%';
    document.getElementById('cost-savings').textContent = data.costSavings || '$0';
    document.getElementById('recent-prs').textContent = (data.recentPRs || []).length;

    // Update stats grid
    document.getElementById('stat-total').textContent = data.totalRemediations || 0;
    document.getElementById('stat-success').textContent = data.successfulRemediations || 0;
    document.getElementById('stat-failed').textContent = data.failedRemediations || 0;
    document.getElementById('stat-rate').textContent =
        ((data.successRate || 0) * 100).toFixed(1) + '%';

    // Update PRs list
    updatePRsList(data.recentPRs || []);
}

// Update PRs list
function updatePRsList(prs) {
    const container = document.getElementById('recent-prs-list');

    if (prs.length === 0) {
        container.innerHTML = '<p class="empty-state">No PRs created yet</p>';
        return;
    }

    container.innerHTML = prs.map(pr => `
        <div class="pr-item">
            <div class="pr-header">
                <span class="pr-number">#${pr.number}</span>
                <span class="pr-status">${pr.status}</span>
            </div>
            <div class="pr-created">
                Created: ${new Date(pr.created).toLocaleString()}
            </div>
            <a href="${pr.url}" target="_blank" style="color: var(--primary-color);">View PR →</a>
        </div>
    `).join('');
}

// Trigger remediation
async function triggerRemediation() {
    const button = document.getElementById('trigger-remediation');
    const resultDiv = document.getElementById('action-result');

    button.disabled = true;
    button.textContent = '🔄 Running...';

    try {
        const response = await fetch(`${API_BASE}/api/remediation/trigger`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();

        if (data.success) {
            showResult('Remediation completed successfully!', 'success');
            addLogEntry('Remediation triggered successfully', 'success');

            // Refresh statistics after 2 seconds
            setTimeout(() => {
                loadStatistics();
            }, 2000);
        } else {
            showResult(`Remediation failed: ${data.error || 'Unknown error'}`, 'error');
            addLogEntry('Remediation failed', 'error');
        }
    } catch (error) {
        showResult(`Error: ${error.message}`, 'error');
        addLogEntry(`Remediation error: ${error.message}`, 'error');
    } finally {
        button.disabled = false;
        button.textContent = '🔧 Trigger Remediation';
    }
}

// Show action result
function showResult(message, type) {
    const resultDiv = document.getElementById('action-result');
    resultDiv.textContent = message;
    resultDiv.className = `action-result show ${type}`;

    setTimeout(() => {
        resultDiv.className = 'action-result';
    }, 5000);
}

// Refresh data
function refreshData() {
    addLogEntry('Refreshing data...', 'info');
    loadHealthStatus();
    loadStatistics();
}

// Add log entry
function addLogEntry(message, type = 'info') {
    const container = document.getElementById('activity-log');

    // Remove empty state
    const emptyState = container.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }

    const timestamp = new Date().toLocaleTimeString();
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.innerHTML = `
        <span class="log-timestamp">[${timestamp}]</span> ${message}
    `;

    // Prepend to show newest first
    container.insertBefore(entry, container.firstChild);

    // Keep only last 50 entries
    while (container.children.length > 50) {
        container.removeChild(container.lastChild);
    }
}

// Auto-refresh
function startAutoRefresh() {
    autoRefreshInterval = setInterval(() => {
        loadHealthStatus();
        loadStatistics();
    }, 30000); // Refresh every 30 seconds
}

function stopAutoRefresh() {
    if (autoRefreshInterval) {
        clearInterval(autoRefreshInterval);
        autoRefreshInterval = null;
    }
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    stopAutoRefresh();
});
