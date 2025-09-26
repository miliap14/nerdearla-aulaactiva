export const mockData = {
  currentUser: { name: 'Julieta Diaz', role: 'profesor', avatarUrl: 'https://placehold.co/100x100/E2E8F0/4A5568?text=JD' },
  celula: {
    name: 'MKT_1',
    alumnos: [
      { id: 1, name: 'Ana Gonzalez', status: 'ok', racha: 12, progreso: 80, ultima_act: 'Hoy' },
      { id: 2, name: 'Carlos Sanchez', status: 'riesgo', racha: 0, progreso: 25, ultima_act: 'Hace 3 días' },
      { id: 3, name: 'Lucia Martinez', status: 'alerta', racha: 2, progreso: 50, ultima_act: 'Ayer' },
      { id: 4, name: 'Pedro Ramirez', status: 'ok', racha: 15, progreso: 100, ultima_act: 'Hoy' }
    ]
  },
  alumnoData: {
    racha: 12,
    xp: 1250,
    desafioHoy: {
      titulo: 'Investigar 3 ONGs y definir su misión y valores en un párrafo.',
      tareaPadre: '[M3] Tarea Final: Plan de Marketing',
      xp: 20
    }
  },
  coordinadorData: {
    stats: { activos: 144, engagement: 82, riesgo: 12, celulas: 18 },
    celulas: [
      { id: 'MKT_1', profesor: 'Julieta Diaz', engagement: 95, riesgo: 0, status: 'ok' },
      { id: 'MKT_2', profesor: 'Lucas Fernandez', engagement: 70, riesgo: 2, status: 'alerta' },
      { id: 'DATA_1', profesor: 'Mariana Costa', engagement: 45, riesgo: 4, status: 'riesgo' }
    ]
  }
};
