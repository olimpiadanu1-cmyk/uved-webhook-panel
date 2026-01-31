async function fetchResults() {
    try {
        const response = await fetch('/api/results');
        const data = await response.json();
        renderLogs(data);
    } catch (err) {
        console.error('Error fetching results:', err);
    }
}

function renderLogs(logs) {
    const list = document.getElementById('logs-list');
    const totalVotes = document.getElementById('total-votes');

    totalVotes.innerText = logs.length;

    if (logs.length === 0) {
        list.innerHTML = '<div class="loading">Ожидание данных...</div>';
        return;
    }

    list.innerHTML = logs.map(log => `
        <div class="log-item">
            <div class="log-time">${log.timestamp}</div>
            <div class="log-content">${formatContent(log.content)}</div>
        </div>
    `).join('');
}

function formatContent(content) {
    // Convert Discord-style markdown to HTML simple bold
    return content
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
}

document.getElementById('refresh-btn').onclick = fetchResults;

// Initial fetch
fetchResults();

// Auto-refresh every 5 seconds
setInterval(fetchResults, 5000);
