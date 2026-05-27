export function renderSkeletons(viewMode, count = 3) {
    let html = '';
    
    if (viewMode === 'single') {
        html += `<div class="zones-grid">`;
        for(let i = 0; i < count; i++) {
            html += `
            <div class="zone-card skeleton-card skeleton">
                <div class="zone-header" style="border:none">
                    <div class="skeleton skeleton-title"></div>
                </div>
                <div class="zone-body">
                    <div class="skeleton skeleton-text" style="width: 80%"></div>
                    <div class="skeleton skeleton-text" style="width: 60%"></div>
                </div>
            </div>`;
        }
        html += `</div>`;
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
