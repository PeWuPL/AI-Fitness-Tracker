'use client';

import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  TimeScale,
  Tooltip,
} from 'chart.js';
import zoomPlugin from 'chartjs-plugin-zoom';
// hammerjs odwołuje się do window przy imporcie — ten moduł jest ładowany tylko po stronie klienta.
import 'hammerjs';

// Jednorazowa rejestracja elementów Chart.js i pluginu zoom/pan (wymóg SIWZ: przybliżanie i przewijanie).
ChartJS.register(
  CategoryScale,
  LinearScale,
  TimeScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler,
  zoomPlugin,
);

export { ChartJS };
