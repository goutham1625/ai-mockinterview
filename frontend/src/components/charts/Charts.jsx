import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, LineElement, PointElement, Tooltip } from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend);

const palette = ['#2563eb', '#14b8a6', '#f97316', '#8b5cf6', '#ef4444', '#0f766e'];

export function ScoreTrend({ rows = [] }) {
  return <Line data={{ labels: rows.map((r) => new Date(r.date).toLocaleDateString()), datasets: [{ label: 'Score', data: rows.map((r) => r.score), borderColor: palette[0], backgroundColor: palette[0], tension: 0.35 }] }} options={{ responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 100 } } }} />;
}

export function CategoryPerformance({ rows = [] }) {
  return <Bar data={{ labels: rows.map((r) => r.category), datasets: [{ label: 'Average score', data: rows.map((r) => r.score), backgroundColor: palette }] }} options={{ responsive: true, maintainAspectRatio: false }} />;
}

export function SkillDistribution({ skills = {} }) {
  return <Doughnut data={{ labels: Object.keys(skills), datasets: [{ data: Object.values(skills), backgroundColor: palette }] }} options={{ responsive: true, maintainAspectRatio: false }} />;
}

export function InterviewFrequency({ rows = [] }) {
  return <Bar data={{ labels: rows.map((r) => new Date(`${r.date}T00:00:00`).toLocaleDateString()), datasets: [{ label: 'Interviews', data: rows.map((r) => r.count), backgroundColor: palette[1] }] }} options={{ responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } }} />;
}
