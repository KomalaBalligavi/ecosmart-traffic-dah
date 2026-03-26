let map;
let trafficChart, pollutionChart, correlationChart, greenImpactChart, hourlyPatternChart;

$(document).ready(function() {
    updateDateTime();
    loadAllData();
    initMap();
    setInterval(loadAllData, 30000);
});

function updateDateTime() {
    const now = new Date();
    $('#currentTime').text(now.toLocaleTimeString());
    setInterval(() => {
        const now = new Date();
        $('#currentTime').text(now.toLocaleTimeString());
    }, 1000);
}

function initMap() {
    map = L.map('map').setView([40.7128, -74.0060], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
}

function loadAllData() {
    loadTrafficHotspots();
    loadPollutionZones();
    loadCorrelationData();
    loadGreenImpact();
    loadRecommendations();
    loadHourlyPatterns();
    loadGreenTable();
    updateKPIs();
    updateMapMarkers();
}

function loadTrafficHotspots() {
    $.getJSON('data/traffic_hotspots.json', function(data) {
        const ctx = document.getElementById('trafficChart').getContext('2d');
        const items = Array.isArray(data) ? data.slice(0, 6) : [data];
        
        if (trafficChart) trafficChart.destroy();
        
        trafficChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: items.map(item => item.location_name),
                datasets: [{
                    label: 'Avg Vehicles',
                    data: items.map(item => item.avg_vehicles),
                    backgroundColor: 'rgba(52, 152, 219, 0.7)',
                    borderColor: '#2980b9',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#333', font: { size: 12 } } }
                },
                scales: {
                    y: { beginAtZero: true, title: { display: true, text: 'Vehicle Count', color: '#333' } },
                    x: { ticks: { color: '#333', font: { size: 11 } } }
                }
            }
        });
    });
}

function loadPollutionZones() {
    $.getJSON('data/pollution_zones.json', function(data) {
        const ctx = document.getElementById('pollutionChart').getContext('2d');
        const items = Array.isArray(data) ? data.slice(0, 6) : [data];
        
        if (pollutionChart) pollutionChart.destroy();
        
        pollutionChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: items.map(item => item.location_name),
                datasets: [{
                    label: 'AQI Level',
                    data: items.map(item => item.avg_aqi),
                    backgroundColor: items.map(item => 
                        item.avg_aqi > 150 ? 'rgba(231, 76, 60, 0.7)' :
                        item.avg_aqi > 100 ? 'rgba(243, 156, 18, 0.7)' :
                        'rgba(46, 204, 113, 0.7)'
                    ),
                    borderColor: '#2c3e50',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#333' } }
                },
                scales: {
                    y: { beginAtZero: true, title: { display: true, text: 'AQI Level', color: '#333' } },
                    x: { ticks: { color: '#333', font: { size: 11 } } }
                }
            }
        });
    });
}

function loadCorrelationData() {
    $.getJSON('data/correlation.json', function(data) {
        const ctx = document.getElementById('correlationChart').getContext('2d');
        const items = Array.isArray(data) ? data : [data];
        
        if (correlationChart) correlationChart.destroy();
        
        correlationChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: items.map(item => item.location_id),
                datasets: [{
                    data: items.map(item => Math.abs(item.correlation_coefficient || 0) * 100),
                    backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#333', font: { size: 12 } } }
                }
            }
        });
    });
}

function loadGreenImpact() {
    $.getJSON('data/green_impact.json', function(data) {
        const ctx = document.getElementById('greenImpactChart').getContext('2d');
        const items = Array.isArray(data) ? data.slice(0, 5) : [data];
        
        if (greenImpactChart) greenImpactChart.destroy();
        
        greenImpactChart = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: items.map(item => item.initiative_type),
                datasets: [{
                    label: 'Planned Impact',
                    data: items.map(item => item.planned_impact || 0),
                    backgroundColor: 'rgba(46, 204, 113, 0.2)',
                    borderColor: '#2ecc71',
                    borderWidth: 2,
                    pointBackgroundColor: '#2ecc71'
                }, {
                    label: 'Current AQI Improvement',
                    data: items.map(item => 200 - (item.current_aqi || 100)),
                    backgroundColor: 'rgba(52, 152, 219, 0.2)',
                    borderColor: '#3498db',
                    borderWidth: 2,
                    pointBackgroundColor: '#3498db'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { labels: { color: '#333', font: { size: 12 } } }
                },
                scales: {
                    r: { ticks: { color: '#333', backdropColor: 'transparent' } }
                }
            }
        });
    });
}

function loadRecommendations() {
    $.getJSON('data/recommendations.json', function(data) {
        const items = Array.isArray(data) ? data : [data];
        let html = '';
        
        items.forEach(item => {
            const priorityClass = (item.priority || 'medium').toLowerCase();
            html += `
                <div class="recommendation-card ${priorityClass}" style="background: #f8f9fa; border-left: 5px solid ${priorityClass === 'critical' ? '#e74c3c' : priorityClass === 'high' ? '#f39c12' : '#3498db'}">
                    <div class="recommendation-header">
                        <span class="priority-badge ${priorityClass}" style="background: ${priorityClass === 'critical' ? '#e74c3c' : priorityClass === 'high' ? '#f39c12' : '#3498db'}; color: white; padding: 4px 12px; border-radius: 20px;">${item.priority || 'Medium'}</span>
                    </div>
                    <div class="recommendation-text" style="color: #333; margin: 10px 0;">${item.recommendation || 'No recommendation'}</div>
                    <div class="location-name" style="color: #666;">📍 ${item.location_name || 'Unknown location'}</div>
                </div>
            `;
        });
        
        $('#recommendations').html(html);
    });
}

function loadHourlyPatterns() {
    $.getJSON('data/time_patterns.json', function(data) {
        const ctx = document.getElementById('hourlyPatternChart').getContext('2d');
        const items = Array.isArray(data) ? data : [data];
        
        if (hourlyPatternChart) hourlyPatternChart.destroy();
        
        hourlyPatternChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: items.map(item => item.hour),
                datasets: [{
                    label: 'Traffic Volume',
                    data: items.map(item => item.avg_traffic || 0),
                    borderColor: '#3498db',
                    backgroundColor: 'rgba(52, 152, 219, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#3498db',
                    pointRadius: 4
                }, {
                    label: 'AQI Level',
                    data: items.map(item => item.avg_aqi || 0),
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointBackgroundColor: '#e74c3c',
                    pointRadius: 4,
                    yAxisID: 'y1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: { color: '#333', font: { size: 12, weight: 'bold' } },
                        position: 'top'
                    },
                    tooltip: { backgroundColor: 'white', titleColor: '#333', bodyColor: '#666' }
                },
                scales: {
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: { display: true, text: 'Traffic Volume', color: '#333', font: { weight: 'bold' } },
                        ticks: { color: '#333' }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: { display: true, text: 'AQI Level', color: '#333', font: { weight: 'bold' } },
                        ticks: { color: '#333' },
                        grid: { drawOnChartArea: false }
                    },
                    x: {
                        ticks: { color: '#333', font: { size: 11, weight: 'bold' } },
                        title: { display: true, text: 'Time of Day', color: '#333' }
                    }
                }
            }
        });
    });
}

function loadGreenTable() {
    $.getJSON('data/green_impact.json', function(data) {
        const items = Array.isArray(data) ? data : [data];
        let html = '';
        
        items.forEach(item => {
            const statusClass = (item.status || 'active').toLowerCase();
            const effectivenessClass = (item.effectiveness || 'medium').toLowerCase();
            
            html += `<tr>
                <td style="color: #333; padding: 12px;"><b>${item.location_name || 'N/A'}</b></td>
                <td style="color: #333;">${item.initiative_type || 'N/A'}</td>
                <td><span class="status-badge status-${statusClass}" style="background: ${statusClass === 'active' ? '#d4edda' : statusClass === 'completed' ? '#cce5ff' : '#fff3cd'}; color: ${statusClass === 'active' ? '#155724' : statusClass === 'completed' ? '#004085' : '#856404'}; padding: 4px 12px; border-radius: 20px;">${item.status || 'Active'}</span></td>
                <td style="color: #333;">${item.planned_impact || 0}</td>
                <td style="color: #333;">${item.tree_coverage || 0}%</td>
                <td style="color: #333;">${item.ev_station_count || 0}</td>
                <td style="color: ${effectivenessClass === 'high' ? '#2ecc71' : effectivenessClass === 'medium' ? '#f39c12' : '#e74c3c'}; font-weight: bold;">${item.effectiveness || 'N/A'}</td>
            </tr>`;
        });
        
        $('#greenTableBody').html(html);
    });
}

function updateKPIs() {
    $.getJSON('data/scorecard.json', function(data) {
        const item = Array.isArray(data) ? data[0] : data;
        
        $('#activeZones').text(item.active_traffic_zones || item.monitored_zones || '12');
        $('#cityAQI').text(Math.round(item.city_avg_aqi || 142));
        $('#greenCount').text(item.green_initiatives_count || '10');
        $('#co2Saved').text(Math.round((item.total_vehicles_today || 15490) / 1000) + 'T');
        
        const aqi = item.city_avg_aqi || 142;
        let label = 'Good';
        if (aqi > 150) label = 'Hazardous';
        else if (aqi > 100) label = 'Unhealthy';
        else if (aqi > 50) label = 'Moderate';
        $('#aqiLabel').text(label);
        
        $('.score-circle').text(Math.round(100 - (aqi / 3)) || '53');
        $('.score-label').html(`Environmental<br>Grade: ${item.environmental_grade || 'C - Moderate'}`);
    });
}

function updateMapMarkers() {
    $.getJSON('data/pollution_zones.json', function(data) {
        const items = Array.isArray(data) ? data : [data];
        
        map.eachLayer((layer) => {
            if (layer instanceof L.Marker || layer instanceof L.CircleMarker) {
                map.removeLayer(layer);
            }
        });
        
        items.forEach(item => {
            if (item.latitude && item.longitude) {
                const color = item.avg_aqi > 150 ? 'red' : item.avg_aqi > 100 ? 'orange' : 'green';
                const marker = L.circleMarker([item.latitude, item.longitude], {
                    radius: 8, fillColor: color, color: '#000', weight: 1, fillOpacity: 0.8
                }).addTo(map);
                marker.bindPopup(`<b>${item.location_name}</b><br>AQI: ${Math.round(item.avg_aqi)}<br>Risk: ${item.health_risk}`);
            }
        });
    });
}