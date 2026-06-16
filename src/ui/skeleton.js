export function renderSkeletons(viewMode, count = 3) {
    let html = '';
    
    if (viewMode === 'single') {
        // Match the actual table output in singleDayView for visual consistency
        html += `<div class="availability-table-wrapper skeleton" style="margin-bottom: 16px;">`;
        html += `<table class="availability-table" style="width: 100%">`;
        html += `<thead><tr>
            <th style="width: 40%"><div class="skeleton skeleton-title" style="width: 60%; margin: 4px 0;"></div></th>
            <th style="width: 15%"><div class="skeleton skeleton-title" style="width: 80%; margin: 4px auto;"></div></th>
            <th style="width: 20%"><div class="skeleton skeleton-title" style="width: 70%; margin: 4px auto;"></div></th>
            <th style="width: 25%"><div class="skeleton skeleton-title" style="width: 50%; margin: 4px auto;"></div></th>
        </tr></thead>`;
        html += `<tbody>`;
        for (let i = 0; i < count; i++) {
            html += `<tr>
                <td><div class="skeleton skeleton-text" style="width: 85%;"></div></td>
                <td><div class="skeleton skeleton-text" style="width: 60%; margin: 0 auto;"></div></td>
                <td><div class="skeleton skeleton-text" style="width: 50%; margin: 0 auto;"></div></td>
                <td><div class="skeleton skeleton-text" style="width: 70%; margin: 0 auto;"></div></td>
            </tr>`;
        }
        html += `</tbody></table></div>`;
    } else {
        html += `<div class="calendar-view-container">
            <table class="calendar-table" style="width: 100%">
                <thead>
                    <tr>
                        <th style="width: 150px"><div class="skeleton skeleton-title" style="margin:0 auto"></div></th>
                        ${Array(7).fill().map(() => `<th><div class="skeleton skeleton-title" style="margin:0 auto"></div></th>`).join('')}
                    </tr>
                </thead>
                <tbody>
                    ${Array(5).fill().map(() => `
                    <tr>
                        <td><div class="skeleton skeleton-text"></div></td>
                        ${Array(7).fill().map(() => `<td><div class="skeleton skeleton-card" style="height:80px; margin:0"></div></td>`).join('')}
                    </tr>`).join('')}
                </tbody>
            </table>
        </div>`;
    }
    
    return html;
}
