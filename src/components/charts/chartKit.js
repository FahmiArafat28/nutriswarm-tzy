export const COLORS = { primary: '#244C3A', secondary: '#3F7657', accent: '#D9A441', grid: '#E4EAE3', text: '#778176', danger: '#D9534F' };
export const axisTick = { fontSize: 12, fill: COLORS.text };
export const axisLabel = (value, extra = {}) => ({ value, fontSize: 12, fill: COLORS.text, ...extra });
